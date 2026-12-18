"""Kiểm tra dữ liệu và pipeline của Honda Insights. Chạy bằng unittest discover."""
import unittest

import numpy as np
import pandas as pd

from model import CAT, FEATURES, fit_demo, payload, predict, prediction_row, read_data


class DashboardTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.df, cls.metrics, ablation = read_data()
        cls.bundle = payload(cls.df, cls.metrics, ablation)
        cls.pipe = fit_demo(cls.df, cls.metrics)
        cls.car = dict(model="City", year=2021, region="Tp Hồ Chí Minh",
                       seller_type="Cá nhân", km=66000, variant="RS", fuel_type="Xăng")

    def test_oof(self):
        d = self.df
        err = d.du_doan_trieu - d.price
        self.assertAlmostEqual(err.abs().mean(), self.metrics["mae"])
        self.assertAlmostEqual(np.sqrt((err**2).mean()), self.metrics["rmse"])
        self.assertAlmostEqual(1 - (err**2).sum() / ((d.price-d.price.mean())**2).sum(),
                               self.metrics["r2"])
        self.assertEqual(sum(r["flag"] for r in self.bundle["rows"]), 17)
        self.assertEqual(sum(r["km_driven"] is None for r in self.bundle["rows"]), 35)

    def test_form_roundtrip(self):
        # Mọi tin phải có thể chuyển từ hộp chi tiết sang form mà không đổi đặc trưng.
        inputs = [{**{k: r[k] for k in CAT}, "km": r["km_driven"], "year": r["year"]}
                  for r in self.bundle["rows"]]
        encoded = pd.DataFrame([prediction_row(self.df, r) for r in inputs], columns=FEATURES)
        pd.testing.assert_frame_equal(encoded, self.df[FEATURES])
        np.testing.assert_allclose(self.pipe.predict(encoded),
                                   self.pipe.predict(self.df[FEATURES]))

    def test_city_and_missing_km(self):
        for km, expected in [(66000, 395.1), (None, 394.2), (0, 407.8),
                             (100000, 367.7), (387000, 365.3)]:
            with self.subTest(km=km):
                result = predict(self.pipe, self.df, {**self.car, "km": km})
                self.assertEqual(round(result, 1), expected)
        d = self.df.query("model == 'City' and year == 2021")
        self.assertEqual((len(d), d.km_driven.count()), (19, 18))
        np.testing.assert_allclose(d.price.quantile([.25, .5, .75]), [372.5, 395, 400])
        self.assertEqual(round((d.du_doan_trieu - d.price).abs().mean(), 2), 22.33)

    def test_bad_inputs(self):
        for override in [{"km": v} for v in (-1, 387001, 1.5, "", False, np.nan)] + [
            {"year": 2021.5}, {"year": 2005}, {"variant": "Invalid"},
            {"region": "Invalid"}, {"fuel_type": "Invalid"}, {"seller_type": "Invalid"},
        ]:
            with self.subTest(override=override), self.assertRaises(ValueError):
                prediction_row(self.df, {**self.car, **override})
        for _, group in self.df.groupby(["model", "year"]):
            if group.fuel_type.nunique() < 2:
                continue
            for variant, subset in group.groupby("variant"):
                missing = set(group.fuel_type) - set(subset.fuel_type)
                if missing:
                    with self.assertRaises(ValueError):
                        prediction_row(self.df, dict(self.car, model=group.model.iloc[0],
                                       year=int(group.year.iloc[0]), variant=variant,
                                       fuel_type=next(iter(missing))))
                    return
        self.fail("Không tìm thấy tổ hợp nhiên liệu cần kiểm tra.")

    def test_seller_groups(self):
        d = self.df
        g = d.groupby(["model", "year", "seller_type"]).price
        counts = g.size().unstack().fillna(0)
        eligible = counts.min(axis=1) >= 3
        weights = counts[eligible].sum(axis=1)
        means = g.mean().unstack().loc[eligible]
        gap = np.average(means["Cửa hàng"]-means["Cá nhân"], weights=weights)
        self.assertEqual((len(weights), weights.sum()), (26, 398))
        self.assertAlmostEqual(gap, self.bundle["contrasts"][-1]["chenh_trieu"])


if __name__ == "__main__":
    unittest.main()
