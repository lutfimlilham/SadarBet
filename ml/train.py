"""Melatih Multinomial Naive Bayes (n-gram karakter) dan mengekspor model ke public/model.json.
Evaluasi: group split (template tertentu sengaja tidak dilihat saat training)."""
import json, random
import pandas as pd, numpy as np
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix
from text_utils import analyzer, normalize, N_MIN, N_MAX

df = pd.read_csv("data/train.csv")
HELD = {"T3", "T7", "T10", "H3", "H6"}
rnd = random.Random(7)
is_test = df.group.isin(HELD) | ((df.group == "H0") & df.index.map(lambda _: rnd.random() < .25))
tr, te = df[~is_test], df[is_test]

vec = CountVectorizer(analyzer=analyzer)
Xtr = vec.fit_transform(tr.text)
nb = MultinomialNB(alpha=1.0).fit(Xtr, tr.label)
prob = nb.predict_proba(vec.transform(te.text))[:, 1]
pred = (prob >= .5).astype(int)
p, r, f, _ = precision_recall_fscore_support(te.label, pred, average="binary", zero_division=0)
cm = confusion_matrix(te.label, pred).tolist()

KW = ["slot", "gacor", "maxwin", "togel", "jackpot", "deposit", "bonus", "wd", "daftar", "link"]
kw_pred = te.text.str.lower().apply(lambda t: int(any(k in t for k in KW)))
kp, kr, kf, _ = precision_recall_fscore_support(te.label, kw_pred, average="binary", zero_division=0)
kcm = confusion_matrix(te.label, kw_pred).tolist()

# uji ketahanan terhadap penyamaran: kalimat uji tulisan tangan (di luar template)
manual = [("s.l.o.t g4c0r m4xw1n daftar di RAJA99", 1), ("S L O T  G A C O R hari ini wd cepat", 1),
          ("depo5it pulsa 10rb bonu5 new member langsung wd", 1), ("slot jadwal konsultasi dosen masih kosong rabu", 0),
          ("link materi kuliah hari ini ada di drive", 0), ("deposit berkas beasiswa ke bagian akademik", 0)]
mp = nb.predict_proba(vec.transform([m[0] for m in manual]))[:, 1]
manual_acc = float(np.mean([(pp >= .5) == bool(l) for pp, (_, l) in zip(mp, manual)]))

names = vec.get_feature_names_out()
logp = nb.feature_log_prob_
w = {names[i]: round(float(logp[1][i] - logp[0][i]), 4) for i in range(len(names))}
prior = float(nb.class_log_prior_[1] - nb.class_log_prior_[0])
json.dump({"n_min": N_MIN, "n_max": N_MAX, "prior": round(prior, 4), "weights": w}, open("../public/model.json", "w"), separators=(",", ":"))
metrics = {"n_train": int(len(tr)), "n_test": int(len(te)), "n_features": len(names), "held_out_groups": sorted(HELD),
 "nb": {"accuracy": round(accuracy_score(te.label, pred), 4), "precision": round(p, 4), "recall": round(r, 4), "f1": round(f, 4), "confusion_matrix": cm},
 "keyword_baseline": {"accuracy": round(accuracy_score(te.label, kw_pred), 4), "precision": round(kp, 4), "recall": round(kr, 4), "f1": round(kf, 4), "confusion_matrix": kcm},
 "manual_obfuscation_test": {"n": len(manual), "accuracy": round(manual_acc, 4)}}
json.dump(metrics, open("metrics.json", "w"), indent=2)
print(json.dumps(metrics, indent=2))
# simpan contoh untuk uji kesetaraan JS
json.dump([{"text": t, "p": float(x)} for t, x in zip([m[0] for m in manual] + list(te.text[:20]), list(mp) + list(prob[:20]))], open("parity_samples.json", "w"))
