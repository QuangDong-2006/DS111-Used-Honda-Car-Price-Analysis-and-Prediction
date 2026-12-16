"""Kiểm tra phiên bản DS111 với 717 dòng đầu vào. Chạy từ thư mục bất kỳ."""
from pathlib import Path
import json
import hashlib
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
raw = ROOT / 'data/raw/data_clean.csv'
tables = ROOT / 'outputs/tables'
assert hashlib.sha256(raw.read_bytes()).hexdigest() == '4c02e06429b08a84ddd9ea901e845add387a8a6639f38f5052a6c88d653e11fa', 'Tệp đầu vào đã thay đổi'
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
counts = d.groupby(['model','year','seller_type']).size().unstack(fill_value=0)
both = counts.loc[counts.min(axis=1).ge(3)]
groups = pd.read_csv(tables / '02_nhom_so_sanh.csv', index_col=[0,1])
assert len(both) == 26 and both.to_numpy().sum() == 398
assert groups.index.equals(both.index) and np.allclose(groups.trong_so, both.sum(axis=1)/398)
assert pd.read_csv(tables / '02_gia_theo_dong.csv')['size'].sum() == len(d)
pred = pd.read_csv(tables / '03_du_doan.csv')
scores = pd.read_csv(tables / '03_chi_so.csv')
assert len(scores) == 7 and pred.dong_csv.equals(d.dong_csv)
assert np.isclose((d.price-pred.du_doan).abs().mean(), scores.MAE.min())
for stem in ('01_Xu_ly_du_lieu','02_EDA','03_Du_doan_gia'):
    nb = json.loads((ROOT / 'notebooks' / (stem+'.ipynb')).read_text(encoding='utf-8'))
    assert nb['nbformat'] == 4 and len({c['id'] for c in nb['cells']}) == len(nb['cells'])
    for cell in nb['cells']:
        if cell['cell_type'] == 'code':
            compile(''.join(cell['source']), stem, 'exec')
            assert not any(o['output_type']=='error' for o in cell['outputs'])
print('OK | 717 -> 649 | 614 có km | 398 tin so sánh | 7 mô hình | 3 notebook')
