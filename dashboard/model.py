"""Load verified out-of-fold results and fit a separate estimator for the demo."""
import json
from hashlib import sha256
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data/processed/Honda_xe_cu.csv"
TABLE = ROOT / "outputs/tables"
RF = ROOT / "outputs/model/random_forest"
RUN = RF / "local"
REVIEW = TABLE / "review_20261217_jyndcuon"
CAT = ["model", "variant", "fuel_type", "region", "seller_type"]
FEATURES = ["xe_age", "km_10k", "km_thieu", *CAT]


def read_data():
    """Reject mismatched sources, folds, keys or OOF scores before displaying them."""
    metrics = json.loads((RUN / "chi_so.json").read_text(encoding="utf-8"))
    for path in [DATA, TABLE / "03_phan_chia.csv"]:
        digest = sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()
        if digest != metrics["sha256"][path.name]:
            raise ValueError(f"{path.name} đã đổi. Cần chạy lại notebook 03.")
    frame = pd.read_csv(DATA)
    scores = pd.read_csv(RUN / "du_doan_oof.csv")
    split = pd.read_csv(TABLE / "03_phan_chia.csv")
    if not (len(frame) == len(scores) == metrics["n"] == 649
            and scores.dong_csv.equals(split.dong_csv)
            and scores.phan_kiem_tra.equals(split.phan_kiem_tra)
            and frame.dong_csv.equals(scores.dong_csv)
            and np.allclose(frame.price, scores.price)
            and metrics["features"] == FEATURES):
        raise ValueError("Dữ liệu và dự đoán OOF không cùng phiên bản.")
    df = frame.merge(scores[["dong_csv", "du_doan_trieu", "phan_kiem_tra"]],
                     on="dong_csv", validate="one_to_one")
    errors = df.du_doan_trieu - df.price
    ablation = pd.read_csv(RF / "eda_bo_tung_cot.csv")
    if not np.allclose(errors.abs().mean(), [metrics["mae"], ablation.mae.iloc[0]]):
        raise ValueError("MAE không khớp với notebook 03.")
    return df, metrics, ablation


def fit_demo(df, metrics):
    """Same transformations as notebook 03, refitted on all listings for new inputs."""
    params = metrics["hyperparameters"].copy()
    limit = params.pop("onehot_min_frequency")
    categories = Pipeline([
        ("fill", SimpleImputer(strategy="constant", fill_value="Không rõ")),
        ("onehot", OneHotEncoder(handle_unknown="ignore", min_frequency=limit)),
    ])
    prep = ColumnTransformer([
        ("km", SimpleImputer(strategy="median"), ["km_10k"]),
        ("numeric", "passthrough", ["xe_age", "km_thieu"]),
        ("categories", categories, CAT),
    ])
    pipe = Pipeline([("preprocess", prep), ("random_forest", RandomForestRegressor(**params))])
    pipe.fit(df[FEATURES], df.price)
    # Only save locally produced pipelines. Never unpickle a user-supplied file.
    folder = RF / "dashboard"
    folder.mkdir(exist_ok=True)
    fingerprint = sha256((json.dumps(metrics, sort_keys=True) + Path(__file__).read_text(
        encoding="utf8")).encode()).hexdigest()[:12]
    path = folder / f"honda_{fingerprint}.joblib"
    if not path.exists():
        joblib.dump(pipe, path, compress=3)
    return pipe


def prediction_row(df, item):
    """Validate an observed model/year and convert kilometres to units of 10,000."""
    year = item["year"]
    if type(year) is not int:
        raise ValueError("Năm sản xuất phải là số nguyên.")
    group = df.loc[(df.model == item["model"]) & (df.year == year)]
    if group.empty or any(item[c] not in df[c].values for c in CAT):
        raise ValueError("Thông tin xe nằm ngoài danh mục.")
    if not ((group.variant == item["variant"]) & (group.fuel_type == item["fuel_type"])).any():
        raise ValueError("Phiên bản hoặc nhiên liệu chưa có trong nhóm này.")
    km = item["km"]
    if km is not None and (type(km) not in (int, float) or not 0 <= km <= df.km_driven.max()
                           or not float(km).is_integer()):
        raise ValueError("Số km nằm ngoài phạm vi hỗ trợ.")
    values = {k: item[k] for k in CAT}
    values.update(xe_age=2026 - year, km_thieu=int(km is None),
                  km_10k=np.nan if km is None else float(km) / 10_000)
    return values


def predict(pipe, df, item):
    """Ước lượng giá rao theo triệu đồng cho một cấu hình đã kiểm tra."""
    row = prediction_row(df, item)
    return float(pipe.predict(pd.DataFrame([row], columns=FEATURES))[0])


def payload(df, metrics, ablation):
    fields = ["dong_csv", "model", "year", "price", "km_driven", "variant", "region",
              "seller_type", "body_type", "fuel_type", "gearbox", "origin", "color",
              "seats", "du_doan_trieu", "phan_kiem_tra"]
    rows = df[fields].copy()
    rows["flag"] = df[["gia_bat_thuong", "km_bat_thuong", "cho_ngoi_hiem"]].any(axis=1)
    def records(frame):
        return json.loads(frame.to_json(orient="records", force_ascii=False))
    return dict(rows=records(rows), metrics=metrics,
                ablation=records(ablation[["scenario", "delta"]]),
                folds=records(pd.read_csv(RUN / "chi_so_theo_phan.csv")),
                sensitivity=records(pd.read_csv(REVIEW / "02_do_nhay_ngoai_le.csv")),
                contrasts=records(pd.read_csv(REVIEW / "02_ba_chenh_lech_trung_binh.csv")))
