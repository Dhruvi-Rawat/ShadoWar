import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
import pickle

print("Reading data...")
df = pd.read_csv(r"D:\Temp\shadowar_research\Phishing-URL-Detection\phishing.csv")

# The data has 'Index' as first column, and 'class' as last column.
X = df.drop(columns=['Index', 'class'])
y = df['class']

print(f"Training GradientBoostingClassifier on {len(X)} rows with {len(X.columns)} features...")
gbc = GradientBoostingClassifier(n_estimators=100, max_depth=4, learning_rate=0.1)
gbc.fit(X, y)

print("Saving natively compiled model to model.pkl...")
with open("model.pkl", "wb") as f:
    pickle.dump(gbc, f)

print("Done! Native model successfully built.")
