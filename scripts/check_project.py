"""Kiểm tra phiên bản DS111 với 717 dòng đầu vào. Chạy từ thư mục bất kỳ."""
from pathlib import Path
import json
import hashlib
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
raw = ROOT / 'data/raw/data_clean.csv'
tables = ROOT / 'outputs/tables'
# Git có thể đổi LF thành CRLF khi checkout trên Windows. Chỉ bỏ khác biệt
# xuống dòng trong bộ nhớ; vẫn kiểm tra nguyên vẹn mọi nội dung và không sửa raw.
raw_content = raw.read_bytes().replace(b'\r\n', b'\n')
assert hashlib.sha256(raw_content).hexdigest() == '4c02e06429b08a84ddd9ea901e845add387a8a6639f38f5052a6c88d653e11fa', 'Nội dung tệp đầu vào đã thay đổi'
r = pd.read_csv(raw)
u = r.loc[r.condition.eq('Đã sử dụng')].drop_duplicates()
d = pd.read_csv(ROOT / 'data/processed/Honda_xe_cu.csv')
assert r.shape == (717, 18) and d.shape == (649, 25)
assert list(u.index + 2) == list(d.dong_csv)
assert d.seller_type.value_counts().to_dict() == {'Cửa hàng':414, 'Cá nhân':235}
pd.testing.assert_series_equal(d.km_trong_tep, u.km_driven.reset_index(drop=True), check_names=False)
assert d.km_driven.isna().equals(d.km_thieu.eq(1)) and d.km_driven.count() == 614
assert np.allclose(d.price * 1e6, d.price_vnd) and d.price.median() == 470
assert np.allclose(d.km_10k * 10000, d.km_driven, equal_nan=True)
assert d.xe_age.eq(2026-d.year).all()
review = pd.read_csv(tables / '01_can_doi_chieu.csv')
assert review.dong_csv.nunique() == 17
flags = ['gia_bat_thuong', 'km_bat_thuong', 'cho_ngoi_hiem']
expected_review = d.loc[d[flags].any(axis=1), list(review.columns)].reset_index(drop=True)
pd.testing.assert_frame_equal(review, expected_review, check_dtype=False)
flow = pd.read_csv(tables / '01_luong_mau.csv')
assert flow.so_tin_con_lai.tolist() == [717, 657, 649]
assert flow.so_tin_loai_o_buoc.tolist() == [0, 60, 8]
quality = pd.read_csv(tables / '01_kiem_tra_nhat_quan.csv')
assert quality.dat.all()
missing_groups = pd.read_csv(tables / '01_thieu_km_theo_nhom.csv')
by_model = missing_groups.loc[missing_groups.phan_nhom.eq('Dòng xe')].set_index('nhom')
expected_missing = d.groupby('model').km_thieu.agg(so_tin='size', thieu_km='sum')
pd.testing.assert_frame_equal(by_model[['so_tin', 'thieu_km']], expected_missing,
                              check_names=False, check_dtype=False)
assert np.allclose(by_model.ty_le_thieu_phan_tram, 100 * by_model.thieu_km / by_model.so_tin)
supplement = pd.read_csv(tables / '01_ra_soat_bo_sung.csv')
expected_supplement = d.loc[d.km_driven.lt(100) | d.model.eq('Khác'), 'dong_csv']
assert supplement.dong_csv.tolist() == expected_supplement.tolist()
sensitivity = pd.read_csv(tables / '01_do_nhay_xu_ly.csv')
assert sensitivity.kich_ban.nunique() == 5
assert sensitivity.so_tin.tolist() == [649, 657, 632, 647, 630]
assert sensitivity.so_nhom_chung.nunique() == 1
roles = pd.read_csv(tables / '01_vai_tro_bien.csv')
assert roles.cot.tolist() == d.columns.tolist()
assert roles.ung_vien_X.sum() == 14 and roles.M6_hien_tai.sum() == 8
assert not roles.set_index('cot').loc[
    ['price', 'price_vnd', 'log_price', 'gia_bat_thuong', 'dong_csv', 'km_trong_tep'], 'ung_vien_X'].any()
decisions = pd.read_csv(tables / '01_nhat_ky_quyet_dinh.csv')
assert len(decisions) == 12 and decisions[['bang_chung', 'quyet_dinh', 'ly_do']].notna().all().all()
counts = d.groupby(['model','year','seller_type']).size().unstack(fill_value=0)
both = counts.loc[counts.min(axis=1).ge(3)]
groups = pd.read_csv(tables / '02_nhom_so_sanh.csv', index_col=[0,1])
assert len(both) == 26 and both.to_numpy().sum() == 398
populations = pd.read_csv(tables / '01_pham_vi_phan_tich.csv')
assert populations.so_tin.tolist() == [649, 614, 398]
main_sensitivity = sensitivity.loc[sensitivity.kich_ban.eq('Mẫu chính')].iloc[0]
means = d.groupby(['model', 'year', 'seller_type']).price.mean().unstack().loc[both.index]
expected_gap = ((means['Cửa hàng'] - means['Cá nhân']) * both.sum(axis=1) / 398).sum()
assert np.isclose(main_sensitivity.chenh_chuan_hoa_trieu, expected_gap)
eda_sensitivity = pd.read_csv(tables / '02_do_nhay_ngoai_le.csv')
assert eda_sensitivity.n.tolist() == [649, 632]
assert eda_sensitivity.n_km.tolist() == [614, 598]
assert eda_sensitivity.n_groups.tolist() == [26, 25]
assert eda_sensitivity.n_compare.tolist() == [398, 376]
assert np.isclose(eda_sensitivity.delta.iloc[0], expected_gap)
assert (eda_sensitivity.lo <= eda_sensitivity.delta).all() and (eda_sensitivity.delta <= eda_sensitivity.hi).all()
contrasts = pd.read_csv(tables / '02_ba_chenh_lech_trung_binh.csv')
assert contrasts.n.tolist() == [649, 398, 398]
assert np.isclose(contrasts.chenh_trieu.iloc[0], d.loc[d.seller_type.eq('Cửa hàng'),'price'].mean() - d.loc[d.seller_type.eq('Cá nhân'),'price'].mean())
assert np.isclose(contrasts.chenh_trieu.iloc[2], expected_gap)
dictionary = pd.read_csv(tables / '02_tu_dien_du_lieu.csv')
assert dictionary.cot.tolist() == d.columns.tolist() and dictionary[['y_nghia','don_vi','vai_tro']].notna().all().all()
within = pd.read_csv(tables / '02_tuong_quan_km_trong_dong_nam.csv')
assert within.du_dieu_kien.equals(within.n.ge(8) & within.so_muc_km.ge(3) & within.so_muc_gia.ge(3))
assert within.loc[~within.du_dieu_kien,'rho'].isna().all()
facets = pd.read_csv(tables / '02_co_mau_km_theo_dong_tuoi.csv').set_index('model')
expected_facet_counts = d.loc[d.km_driven.notna()].model.value_counts().head(3)
assert facets.sum(axis=1).to_dict() == expected_facet_counts.to_dict()
assert groups.index.equals(both.index) and np.allclose(groups.trong_so, both.sum(axis=1)/398)
assert pd.read_csv(tables / '02_gia_theo_dong.csv')['size'].sum() == len(d)
pred = pd.read_csv(tables / '03_du_doan.csv')
scores = pd.read_csv(tables / '03_chi_so.csv')
assert len(scores) == 7 and pred.dong_csv.equals(d.dong_csv)
assert np.isclose((d.price-pred.du_doan).abs().mean(), scores.MAE.min())
allocation = pd.read_csv(tables / '03_phan_chia.csv')
assert allocation.dong_csv.equals(d.dong_csv)
assert allocation.phan_kiem_tra.value_counts().sort_index().tolist() == [130, 130, 130, 130, 129]
assert allocation.groupby('nhom_dau_vao').phan_kiem_tra.nunique().eq(1).all()
# Kiểm tra bộ chia đã lưu có khớp điểm baseline thực tế, không phải chỉ khớp số tin.
dummy_pred = np.empty(len(d))
for part in range(1, 6):
    validation = allocation.phan_kiem_tra.eq(part)
    dummy_pred[validation] = d.loc[~validation, 'price'].median()
assert np.isclose(np.abs(d.price - dummy_pred).mean(), scores.loc[scores['Mô hình'].eq('M0 · Trung vị'), 'MAE'].iloc[0])

# Các bảng 03_* ở trên là kết quả lịch sử. Đối chiếu riêng lần chạy một Random Forest.
run_root = ROOT / 'outputs/model/random_forest'
runs = [path for path in [run_root / 'kaggle', run_root / 'local'] if (path / 'chi_so.json').is_file()]
assert runs, 'Chưa có lần chạy Random Forest: chạy notebook 03 trước khi kiểm tra toàn dự án'
data_file = ROOT / 'data/processed/Honda_xe_cu.csv'
split_file = tables / '03_phan_chia.csv'
hashes = {file.name: hashlib.sha256(file.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
          for file in [data_file, split_file]}
for run in runs:
    metrics = json.loads((run / 'chi_so.json').read_text(encoding='utf-8'))
    oof = pd.read_csv(run / 'du_doan_oof.csv')
    fold_metrics = pd.read_csv(run / 'chi_so_theo_phan.csv')
    preprocess = pd.read_csv(run / 'tien_xu_ly_theo_phan.csv')
    features = ['xe_age', 'km_10k', 'km_thieu', 'model', 'variant', 'fuel_type', 'region', 'seller_type']
    assert metrics['sha256'] == hashes and metrics['features'] == features
    assert metrics['runtime'] == run.name and metrics['model'] == 'RandomForestRegressor'
    assert metrics['n'] == 649 and metrics['folds'] == 5 and metrics['price_unit'] == 'million VND'
    assert oof.dong_csv.equals(d.dong_csv) and oof.phan_kiem_tra.equals(allocation.phan_kiem_tra)
    assert np.allclose(oof.price, d.price) and np.isfinite(oof.du_doan_trieu).all()
    residual = oof.du_doan_trieu - d.price
    assert np.allclose(residual, oof.sai_so_co_dau)
    assert np.allclose(residual.abs(), oof.sai_so_tuyet_doi)
    assert np.isclose(metrics['mae'], residual.abs().mean())
    assert np.isclose(metrics['rmse'], np.sqrt(residual.pow(2).mean()))
    assert np.isclose(metrics['r2'], 1 - residual.pow(2).sum() / (d.price - d.price.mean()).pow(2).sum())
    assert fold_metrics.n.tolist() == [130, 130, 130, 130, 129]
    assert np.isclose(metrics['mae'], fold_metrics.n.dot(fold_metrics.mae) / len(d))
    if 'mae_train_mean_across_folds' in metrics:
        assert (fold_metrics.n_train + fold_metrics.n).eq(len(d)).all()
        for metric in ('mae', 'rmse', 'r2'):
            assert np.isclose(metrics[f'{metric}_train_mean_across_folds'], fold_metrics[f'{metric}_train'].mean())
    for row in preprocess.itertuples(index=False):
        eval_mask = allocation.phan_kiem_tra.eq(row.phan)
        assert row.n_eval == eval_mask.sum() and row.n_train == (~eval_mask).sum()
        assert row.thieu_km_eval == d.loc[eval_mask, 'km_thieu'].sum()
        assert row.trung_nhom_train_eval == 0
        assert np.isclose(row.km_dien_trung_vi_train, d.loc[~eval_mask, 'km_driven'].median())
for stem in ('01_Xu_ly_du_lieu','02_EDA','03_Du_doan_gia'):
    nb = json.loads((ROOT / 'notebooks' / (stem+'.ipynb')).read_text(encoding='utf-8'))
    assert nb['nbformat'] == 4 and len({c['id'] for c in nb['cells']}) == len(nb['cells'])
    if stem == '02_EDA':
        headings = [line for c in nb['cells'] if c['cell_type']=='markdown' for line in ''.join(c['source']).splitlines()]
        assert sum(line.startswith('# ') for line in headings) == 1
        h2 = [line for line in headings if line.startswith('## ')]
        assert len(h2) == 10 and all(line.startswith(f'## {i}. ') for i,line in enumerate(h2,1))
    code_cells = [c for c in nb['cells'] if c['cell_type'] == 'code']
    assert [c['execution_count'] for c in code_cells] == list(range(1, len(code_cells) + 1)), 'Notebook chưa chạy lại đầy đủ'
    for cell in nb['cells']:
        if cell['cell_type'] == 'code':
            compile(''.join(cell['source']), stem, 'exec')
            assert not any(o['output_type']=='error' for o in cell['outputs'])
print('OK | 717 -> 649 | 614 có km | 398 tin so sánh | Random Forest OOF 5 phần | 3 notebook')
