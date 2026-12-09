"""Membuat dataset AWAL (sintetis) untuk prototipe. GANTI/TAMBAH dengan komentar nyata
yang Anda kumpulkan (anonim) agar hasil evaluasi bermakna. Kolom: text,label,group."""
import csv, random
random.seed(42)

brands = ["RAJA99", "MAXWIN88", "KOIN777", "BINTANG4D", "LUCKY88", "SULTAN168", "NAGA303", "DEWI77", "HOKI4D", "GARUDA99"]
games = ["slot", "gates of olympus", "sweet bonanza", "mahjong ways", "aviator", "starlight princess"]
bonus = ["bonus 100%", "bonus new member", "freebet 50rb", "cashback 10%", "bonus deposit"]
cta = ["di bio", "di profil", "klik link", "cek link di komentar", "chat admin"]
spam_t = {
 "T1": "{b} situs slot gacor hari ini {bo}, daftar sekarang {c}",
 "T2": "main {g} di {b} maxwin terus, wd {n}rb cair, link {c}",
 "T3": "bosen jadi miskin? {b} kasih {bo}, deposit {n}rb bisa langsung main",
 "T4": "{b} rtp {n} persen gacor parah, {c}",
 "T5": "ibu saya dapat {n} juta dari {b}, cek {c}",
 "T6": "kode {b} {bo}, deposit pulsa tanpa potongan, daftar {c}",
 "T7": "{b} link alternatif resmi anti blokir, daftar gratis {c}",
 "T8": "jackpot {n} juta kemarin di {g} {b}, buruan gabung {c}",
 "T9": "togel prediksi jitu hari ini bocoran {b}, {c}",
 "T10": "info gacor {b} jam hoki malam ini, pola {g}, {c}",
}
leet = {"a": "4", "i": "1", "e": "3", "o": "0", "s": "5"}
def obfuscate(s):
    r = random.random()
    words = s.split()
    def tweak(w):
        if w in ("slot", "gacor", "maxwin", "togel", "jackpot", "deposit", "bonus", "daftar", "wd"):
            m = random.random()
            if m < .35: return " ".join(w)
            if m < .6: return ".".join(w)
            if m < .85: return "".join(leet.get(ch, ch) if random.random() < .5 else ch for ch in w)
        return w
    return " ".join(tweak(w) for w in words) if r < .7 else s

rows = []
for g, t in spam_t.items():
    for _ in range(40):
        s = t.format(b=random.choice(brands), g=random.choice(games), bo=random.choice(bonus),
                     c=random.choice(cta), n=random.choice([10, 25, 50, 75, 98, 100, 150, 500]))
        rows.append((obfuscate(s), 1, g))

mk = ["statistika", "basis data", "kalkulus", "pemrograman web", "sains data"]
hard = {
 "H1": "slot waktu bimbingan kosong hari {d} jam {h}, silakan daftar ke asisten",
 "H2": "link tugas {m} sudah ada di classroom, deadline {d}",
 "H3": "daftar hadir praktikum {m} ditutup jam {h}",
 "H4": "bonus nilai untuk yang presentasi duluan di kelas {m}",
 "H5": "deposit judul skripsi ke prodi paling lambat hari {d}",
 "H6": "suaranya gacor banget, konsernya kemarin keren parah",
 "H7": "menang lomba debat kemarin, makasih ya buat semua dukungannya",
 "H8": "tolong kirim link zoom kuliah {m} jam {h}",
}
days = ["senin", "selasa", "rabu", "kamis", "jumat"]
for g, t in hard.items():
    for _ in range(45):
        rows.append((t.format(d=random.choice(days), h=random.choice(["08.00", "10.30", "13.00", "15.30"]), m=random.choice(mk)), 0, g))

base = """mantap kak lanjut terus videonya
tugas statistik deadline kapan ya
makasih infonya sangat membantu
ada yang tau kosan murah dekat kampus
selamat ulang tahun semoga sehat selalu
kuliah hari ini jadi online atau offline
rekomendasi laptop buat coding dong
videonya bagus banget penjelasannya jelas
siapa yang udah selesai laporan praktikum
besok ada ujian jangan lupa belajar
lagi nyari buku referensi sains data
kopi di kantin kampus enak banget
yuk futsal sore ini di lapangan fakultas
semangat buat yang lagi skripsi
boleh minta catatan kuliah minggu lalu
jalan menuju kampus macet parah pagi ini
dosennya baik banget jelasin pelan pelan
aku suka banget lagu ini enak didengar
tempat makan murah di jogja ada rekomendasi
tolong bantu cara install python di windows
hujan deras banget dari tadi pagi
turnamen e sport kampus dibuka pendaftarannya
promo diskon makanan di kantin hari ini
kapan pengumuman beasiswa keluar
aku baru belajar regresi linear seru juga ya
hati hati ya di jalan sudah malam
barang bagus pengiriman cepat penjual ramah
nonton film apa weekend ini
workshop machine learning gratis loh ayo ikut
terima kasih sudah berbagi pengalaman magangnya""".split("\n")
openers = ["kak", "guys", "halo semua", "permisi", "btw", "info dong", "eh", "makasih", "tolong", "oiya"]
tails = ["lanjut terus videonya", "tugas statistik deadline kapan", "ada yang punya catatan kuliah minggu lalu", "kosan murah dekat kampus ada",
         "kantin kampus enak banget hari ini", "yuk futsal sore ini", "semangat yang lagi skripsi", "jelasin materi regresi dong",
         "hujan deras dari tadi pagi", "pengumuman beasiswa kapan keluar", "workshop machine learning gratis ayo ikut", "laporan praktikum udah selesai belum",
         "rekomendasi laptop buat coding", "jalan menuju kampus macet", "lagu ini enak banget didengar"]
for o in openers:
    for t in tails:
        rows.append((f"{o} {t}", 0, "H0"))
for line in base:
    rows.append((line, 0, "H0"))
v6 = ["suaranya gacor banget konsernya keren", "motor tetangga knalpotnya gacor parah", "kicauan burungnya gacor tiap pagi", "vokalis band ini gacor abis"]
v7 = ["menang lomba debat kemarin makasih dukungannya", "jackpot banget dapat tiket konser gratis dari kampus", "dapat bonus lembur dari kantor magang", "free wifi di perpustakaan bisa dipakai semua mahasiswa"]
for _ in range(25):
    rows.append((random.choice(v6) + " " + random.choice(days), 0, "H6"))
    rows.append((random.choice(v7) + " " + random.choice(days), 0, "H7"))

rows = list(dict.fromkeys(rows))
random.shuffle(rows)
with open("data/train.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["text", "label", "group"]); w.writerows(rows)
print(len(rows), "baris;", sum(r[1] for r in rows), "judol")
