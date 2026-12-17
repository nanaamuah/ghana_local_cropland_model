# G1: train a random forest on the Sentinel-2 season values and compare it with WorldCover
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd
from sklearn.ensemble import RandomForestClassifier

Path("outputs").mkdir(exist_ok=True)

df = pd.read_csv("data/raw/g1_features.csv").dropna()
feats = [c for c in df.columns if c.startswith(("dry_", "main_", "late_"))]   # the 12 season values
train = df[df["set"] == "train"]
test = df[df["set"] == "test"].copy()

# Random forest trained on my labels (ref), then used to predict the test points
rf = RandomForestClassifier(n_estimators=500, random_state=1).fit(train[feats], train["ref"])
test["local"] = rf.predict(test[feats])

# Accuracy, weighted by how much of the district each WorldCover class covers.
# The test points were not spread evenly over the district, so a plain average would be biased.
area = pd.read_csv("data/raw/map_area_ha.csv").set_index("value")["area"]
w = area / area.sum()


def accuracy(col):
    correct = (test[col] == test["ref"]).groupby(test["map"]).mean()   # share correct in each class
    return round(float((correct * w.reindex(correct.index)).sum()), 3)


print("WorldCover:", accuracy("map"), "| Local model:", accuracy("local"))

# Which season and band the forest used most
pd.Series(rf.feature_importances_, index=feats).sort_values().plot.barh(figsize=(6, 5))
plt.title("Which season and band are most important")
plt.tight_layout()
plt.savefig("outputs/feature_importance.png", dpi=200)
