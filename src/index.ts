// Mengimpor modul bawaan Node.js untuk membaca input dari terminal
import * as readline from "readline";

// Membuat antarmuka pembaca input dan output terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Fungsi bantu untuk meminta input pengguna secara berurutan
function tanya(pertanyaan: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(pertanyaan, (jawaban: string) => {
      resolve(jawaban);
    });
  });
}

// ============================================================================
// BAGIAN 1: DEFINISI TIPE DATA & DATA AWAL (SEED)
// ============================================================================

// Mendefinisikan struktur data untuk entitas Gitar
interface Gitar {
  id: string;        // Kode unik gitar
  nama: string;      // Nama model gitar
  merek: string;     // Merek pabrikan gitar
  kategori: string;  // Kategori gitar: Akustik, Elektrik, atau Bass
  harga: number;     // Harga satuan gitar dalam Rupiah
  stok: number;      // Jumlah unit stok yang tersedia
  tersedia: boolean; // Status ketersediaan barang bernilai true jika stok lebih dari 0
}

// Menyimpan daftar data gitar di dalam memori menggunakan variabel let dan array
let daftarGitar: Gitar[] = [
  { id: "GTR-01", nama: "Fender Stratocaster", merek: "Fender", kategori: "Elektrik", harga: 12500000, stok: 4, tersedia: true },
  { id: "GTR-02", nama: "Yamaha F310", merek: "Yamaha", kategori: "Akustik", harga: 1450000, stok: 10, tersedia: true },
  { id: "GTR-03", nama: "Ibanez SR300E", merek: "Ibanez", kategori: "Bass", harga: 5800000, stok: 3, tersedia: true },
  { id: "GTR-04", nama: "Gibson Les Paul", merek: "Gibson", kategori: "Elektrik", harga: 24000000, stok: 2, tersedia: true },
  { id: "GTR-05", nama: "Cort AD810", merek: "Cort", kategori: "Akustik", harga: 1650000, stok: 0, tersedia: false },
];

// ============================================================================
// BAGIAN 2: FUNGSI BANTU (HELPER)
// ============================================================================

// Fungsi berparameter dengan return number untuk mencari posisi index gitar berdasarkan ID
function cariIndexGitarById(idCari: string): number {
  // Menggunakan method array findIndex untuk mencocokkan ID tanpa sensitif huruf besar atau kecil
  return daftarGitar.findIndex(
    (item: Gitar) => item.id.toLowerCase() === idCari.trim().toLowerCase()
  );
}

// Fungsi berparameter dengan return objek Gitar atau undefined untuk mengecek keberadaan ID gitar
function cariGitarById(idCari: string): Gitar | undefined {
  // Menggunakan method array find untuk mengambil objek gitar yang ID-nya cocok (case-insensitive)
  return daftarGitar.find(
    (item: Gitar) => item.id.toLowerCase() === idCari.trim().toLowerCase()
  );
}

// Fungsi tanpa parameter dengan return string untuk menghasilkan saran ID unik berikutnya
function buatIdGitarOtomatis(): string {
  // Memulai nomor urut dari panjang array ditambah 1
  let nomorUrut: number = daftarGitar.length + 1;
  let kandidatId: string = "";
  let sudahTerpakai: boolean = true;

  // Menggunakan perulangan while untuk memastikan kandidat ID belum ada di dalam daftarGitar
  while (sudahTerpakai) {
    // Memformat nomor urut menjadi 2 digit (contoh: 06, 07, dst.)
    const nomorFormatted: string = nomorUrut < 10 ? `0${nomorUrut}` : `${nomorUrut}`;
    kandidatId = `GTR-${nomorFormatted}`;

    // Mengecek apakah kandidat ID sudah ada di array
    if (cariIndexGitarById(kandidatId) === -1) {
      sudahTerpakai = false;
    } else {
      nomorUrut += 1;
    }
  }

  return kandidatId;
}

// Fungsi berparameter dengan return hasil hitung aritmatika untuk menghitung total nilai aset stok
function hitungTotalNilaiStok(hargaSatuan: number, jumlahStok: number): number {
  // Mengalikan harga satuan dengan jumlah stok menggunakan operator aritmatika perkalian
  const totalNilai: number = hargaSatuan * jumlahStok;
  return totalNilai;
}

// Fungsi tanpa parameter dan tanpa return (void) untuk menampilkan daftar gitar terkini
function tampilkanRingkasanGitar(): void {
  console.log("\n--- Daftar Gitar Saat Ini ---");

  // Mengecek jika array data gitar masih kosong
  if (daftarGitar.length === 0) {
    console.log("[Info] Belum ada data gitar tersimpan di memori.");
    console.log("-----------------------------");
    return;
  }

  // Menggunakan perulangan for...of untuk menelusuri seluruh elemen array daftarGitar
  for (const gitar of daftarGitar) {
    // Menentukan label status menggunakan properti boolean tersedia
    const labelStatus: string = gitar.tersedia ? "Tersedia" : "Habis";
    console.log(
      `[${gitar.id}] ${gitar.nama} | Merek: ${gitar.merek} (${gitar.kategori}) - Rp${gitar.harga.toLocaleString("id-ID")} | Stok: ${gitar.stok} | Tersedia: ${gitar.tersedia} (${labelStatus})`
    );
  }
  console.log("-----------------------------");
}

// ============================================================================
// BAGIAN 3: FITUR UTAMA - CREATE (TAMBAH DATA GITAR)
// ============================================================================

// Fungsi untuk menambah data gitar baru beserta validasi input dasar
async function tambahGitar(): Promise<void> {
  console.log("\n=== TAMBAH DATA GITAR BARU (CREATE) ===");

  // Menampilkan daftar gitar yang sudah ada agar pengguna melihat ID yang telah terpakai
  tampilkanRingkasanGitar();

  // Membuat saran ID unik otomatis menggunakan fungsi bantu
  const saranId: string = buatIdGitarOtomatis();

  // 1. Input dan validasi ID unik (tidak boleh kosong dan tidak boleh duplikat)
  let idBaru: string = "";
  let idValid: boolean = false;

  while (!idValid) {
    const inputId: string = (
      await tanya(`Masukkan ID Gitar unik (Tekan Enter untuk pakai "${saranId}"): `)
    ).trim().toUpperCase();

    // Menggunakan saran ID otomatis jika pengguna langsung menekan Enter
    const kandidatId: string = inputId === "" ? saranId : inputId;

    // Validasi agar ID tidak kosong
    if (kandidatId === "") {
      console.log("[Error] ID gitar tidak boleh kosong!");
    } else if (cariGitarById(kandidatId) !== undefined) {
      // Mencegah duplikasi ID di dalam array daftarGitar
      console.log(`[Error] ID "${kandidatId}" sudah digunakan! Silakan masukkan ID lain.`);
    } else {
      idBaru = kandidatId;
      idValid = true;
    }
  }

  // 2. Input dan validasi nama model gitar (tidak boleh kosong)
  let namaBaru: string = "";
  let namaValid: boolean = false;

  while (!namaValid) {
    const inputNama: string = (await tanya("Masukkan Nama Model Gitar: ")).trim();

    if (inputNama === "") {
      console.log("[Error] Nama model gitar tidak boleh kosong!");
    } else {
      namaBaru = inputNama;
      namaValid = true;
    }
  }

  // 3. Input dan validasi merek gitar (tidak boleh kosong)
  let merekBaru: string = "";
  let merekValid: boolean = false;

  while (!merekValid) {
    const inputMerek: string = (await tanya("Masukkan Merek Gitar: ")).trim();

    if (inputMerek === "") {
      console.log("[Error] Merek gitar tidak boleh kosong!");
    } else {
      merekBaru = inputMerek;
      merekValid = true;
    }
  }

  // 4. Input dan validasi kategori gitar menggunakan seleksi kondisi bersarang 3 tingkat (while -> if/else -> switch)
  let kategoriBaru: string = "";
  let kategoriValid: boolean = false;

  // Tingkat 1: perulangan while sampai pengguna memilih kategori yang sah
  while (!kategoriValid) {
    console.log("Pilih Kategori Gitar: [1] Akustik | [2] Elektrik | [3] Bass");
    const pilihKategori: string = (await tanya("Masukkan pilihan kategori (1-3): ")).trim();

    // Tingkat 2: seleksi kondisi if/else untuk mengecek apakah input kosong
    if (pilihKategori === "") {
      console.log("[Error] Pilihan kategori tidak boleh kosong!");
    } else {
      // Tingkat 3: seleksi kondisi switch dengan 3 case ditambah default dan break
      switch (pilihKategori) {
        case "1":
          kategoriBaru = "Akustik";
          kategoriValid = true;
          break;
        case "2":
          kategoriBaru = "Elektrik";
          kategoriValid = true;
          break;
        case "3":
          kategoriBaru = "Bass";
          kategoriValid = true;
          break;
        default:
          console.log("[Error] Pilihan kategori tidak valid! Masukkan angka 1, 2, atau 3.");
          break;
      }
    }
  }

  // 5. Input dan validasi harga satuan (harus angka valid dan lebih dari 0)
  let hargaBaru: number = 0;
  let hargaValid: boolean = false;

  while (!hargaValid) {
    const inputHarga: string = (await tanya("Masukkan Harga Satuan Gitar (Rp): ")).trim();

    if (inputHarga === "") {
      console.log("[Error] Harga gitar tidak boleh kosong!");
    } else {
      const angkaHarga: number = Number(inputHarga);
      // Validasi menggunakan operator logika OR dan perbandingan kurang dari sama dengan
      if (isNaN(angkaHarga) || angkaHarga <= 0) {
        console.log("[Error] Harga harus berupa angka valid lebih dari 0!");
      } else {
        hargaBaru = angkaHarga;
        hargaValid = true;
      }
    }
  }

  // 6. Input dan validasi jumlah stok awal (harus bilangan bulat dan tidak negatif)
  let stokBaru: number = 0;
  let stokValid: boolean = false;

  while (!stokValid) {
    const inputStok: string = (await tanya("Masukkan Jumlah Stok Awal (unit): ")).trim();

    if (inputStok === "") {
      console.log("[Error] Jumlah stok tidak boleh kosong!");
    } else {
      const angkaStok: number = Number(inputStok);
      // Validasi bilangan bulat non-negatif menggunakan operator logika NOT dan AND
      if (!isNaN(angkaStok) && Number.isInteger(angkaStok) && angkaStok >= 0) {
        stokBaru = angkaStok;
        stokValid = true;
      } else {
        console.log("[Error] Stok harus berupa bilangan bulat yang valid dan tidak negatif (minimal 0)!");
      }
    }
  }

  // Menentukan nilai boolean tersedia berdasarkan jumlah stok (> 0 bernilai true)
  const statusTersedia: boolean = stokBaru > 0;

  // Membentuk objek gitar baru sesuai interface Gitar
  const gitarBaru: Gitar = {
    id: idBaru,
    nama: namaBaru,
    merek: merekBaru,
    kategori: kategoriBaru,
    harga: hargaBaru,
    stok: stokBaru,
    tersedia: statusTersedia,
  };

  // Menyimpan data gitar baru ke dalam array daftarGitar menggunakan operasi push
  daftarGitar.push(gitarBaru);

  // Menghitung total nilai aset stok untuk data gitar yang baru ditambahkan
  const totalNilaiAset: number = hitungTotalNilaiStok(gitarBaru.harga, gitarBaru.stok);

  // Menampilkan konfirmasi keberhasilan penambahan data
  console.log("\n[Sukses] Data gitar baru berhasil ditambahkan!");
  console.log(`- ID Gitar        : ${gitarBaru.id}`);
  console.log(`- Nama Model      : ${gitarBaru.nama}`);
  console.log(`- Merek           : ${gitarBaru.merek}`);
  console.log(`- Kategori        : ${gitarBaru.kategori}`);
  console.log(`- Harga Satuan    : Rp${gitarBaru.harga.toLocaleString("id-ID")}`);
  console.log(`- Jumlah Stok     : ${gitarBaru.stok} unit`);
  console.log(`- Status Tersedia : ${gitarBaru.tersedia}`);
  console.log(`- Total Nilai Aset: Rp${totalNilaiAset.toLocaleString("id-ID")}`);

  // Menampilkan daftar gitar terbaru setelah operasi push
  tampilkanRingkasanGitar();
}

// ============================================================================
// BAGIAN 4: MENU UTAMA PENGUJIAN CREATE
// ============================================================================

// Fungsi utama untuk menjalankan menu pengujian Create secara berulang
async function jalankanMenuPengujian(): Promise<void> {
  // Menggunakan variabel let karena nilai status berjalan akan berubah saat pengguna memilih keluar
  let sedangBerjalan: boolean = true;

  // Perulangan while utama untuk menjaga menu tetap berjalan sampai pengguna memilih keluar
  while (sedangBerjalan) {
    console.log("\n============================================");
    console.log("    SISTEM MANAJEMEN TOKO GITAR (CREATE)    ");
    console.log("============================================");
    console.log("1. Tambah Data Gitar (Create)");
    console.log("0. Keluar");

    const pilihanMenu: string = (await tanya("Pilih menu (0-1): ")).trim();

    // Seleksi kondisi switch untuk mengarahkan pilihan menu pengguna
    switch (pilihanMenu) {
      case "1":
        await tambahGitar();
        break;
      case "0": {
        // Menampilkan ringkasan akhir menggunakan perulangan for biasa sebelum keluar
        let totalSemuaStok: number = 0;
        let totalSemuaHarga: number = 0;

        for (let i: number = 0; i < daftarGitar.length; i++) {
          const itemGitar: Gitar | undefined = daftarGitar[i];
          if (itemGitar !== undefined) {
            totalSemuaStok += itemGitar.stok;
            totalSemuaHarga += itemGitar.harga;
          }
        }

        // Contoh penggunaan operator aritmatika pengurangan dan compound (-=, *=, /=)
        let stokBersih: number = totalSemuaStok;
        stokBersih -= 0;

        let rataRataHarga: number = daftarGitar.length > 0 ? totalSemuaHarga / daftarGitar.length : 0;
        rataRataHarga *= 1;
        rataRataHarga /= 1;

        // Menggunakan operator sisa bagi (%) untuk mengecek kelipatan stok
        const sisaBagiSepuluh: number = stokBersih % 10;

        console.log(`\nTotal seluruh model gitar: ${daftarGitar.length} jenis`);
        console.log(`Total stok di toko: ${stokBersih} unit (Sisa bagi 10: ${sisaBagiSepuluh}).`);
        console.log(`Rata-rata harga katalog saat ini: Rp${Math.round(rataRataHarga).toLocaleString("id-ID")}`);
        console.log("Terima kasih telah menggunakan sistem Toko Gitar!");
        sedangBerjalan = false;
        rl.close();
        break;
      }
      default:
        console.log("[Error] Pilihan menu tidak valid! Silakan masukkan angka 0 atau 1.");
        break;
    }
  }
}

// Memanggil fungsi menu utama untuk memulai program
jalankanMenuPengujian();