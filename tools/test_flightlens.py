import subprocess
import sys
import unittest
from pathlib import Path

from flightlens import analyze

ROOT = Path(__file__).resolve().parents[1]
SAMPLE = ROOT / "examples" / "synthetic.csv"
HEADER = SAMPLE.read_text(encoding="utf-8-sig").splitlines()[0] + "\n"


class FlightLensTests(unittest.TestCase):
    def test_shared_fixture(self):
        summary = analyze(SAMPLE.read_text(encoding="utf-8-sig"))
        self.assertEqual(summary["covered_s"], 5)
        self.assertEqual(summary["average_w"], 168)
        self.assertEqual(summary["peak_w"], 288)
        self.assertAlmostEqual(summary["energy_wh"], 840 / 3600)
        self.assertEqual(summary["ranges"]["temperature_c"], (25, 28))
        self.assertEqual(summary["missing"], {"voltage_v": 1, "current_a": 0, "temperature_c": 1})

    def test_irregular_unsorted(self):
        result = analyze(HEADER + "15,10,20,0,ok,A\n11,10,0,0,ok,A\n11.5,10,10,0,ok,A")
        self.assertAlmostEqual(result["energy_wh"], 550 / 3600)
        self.assertEqual(result["average_w"], 137.5)

    def test_missing_current_breaks_integration(self):
        result = analyze(HEADER + "0,10,1,,x,A\n1,10,NA,null,x,A\n2,10,0,N/A,x,A")
        self.assertIsNone(result["energy_wh"])
        self.assertIsNone(result["average_w"])
        self.assertIsNone(result["ranges"]["temperature_c"])
        self.assertEqual(result["missing"]["current_a"], 1)

    def test_signed_power(self):
        result = analyze(HEADER + "0,12,-2,20,ok,A\n3600,12,-2,20,ok,A")
        self.assertEqual(result["energy_wh"], -24)
        self.assertEqual(result["peak_w"], -24)

    def test_invalid_files(self):
        for body in ("", "0,2,NaN,3,ok,A", "0,2,1,3,,A", "0,2,1,3,ok,A\n0,2,1,3,ok,A",
                     "0,2,1,3,ok,A\n1,2,1,3,ok,B", "1,-2,3,4,ok,A", "0,1,2,3,ok"):
            with self.subTest(body=body), self.assertRaises(ValueError):
                analyze(HEADER + body)

    def test_cli(self):
        command = [sys.executable, str(ROOT / "tools" / "flightlens.py")]
        output = subprocess.check_output(command + [str(SAMPLE)], text=True)
        self.assertIn("168.00 W", output)
        self.assertIn("0.23 Wh", output)
        error = subprocess.run(command + ["unknown.csv"], capture_output=True)
        self.assertEqual(error.returncode, 2)


if __name__ == "__main__":
    unittest.main()
