// Mengimpor modul bawaan Node.js untuk membaca input dari terminal
import * as readline from "readline";

// Membuat antarmuka pembaca input dan output terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Fungsi bantu untuk meminta input pengguna secara berurutan (asynchronous)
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

// Menyimpan daftar data gitar di dalam memori menggunakan variabel let dan array (minimal 5 seed data)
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
  // Mengalikan harga satuan dengan jumlah stok menggunakan operator aritmatika perkalian (*)
  const totalNilai: number = hargaSatuan * jumlahStok;
  return totalNilai;
}

// Fungsi tanpa parameter dan tanpa return (void) untuk menampilkan ringkasan daftar gitar terkini
function tampilkanRingkasanGitar(): void {
  console.log("\n--- Ringkasan Daftar Gitar Saat Ini ---");

  // Penanganan data kosong jika array daftarGitar tidak memiliki elemen
  if (daftarGitar.length === 0) {
    console.log("[Info] Data gitar masih kosong! Belum ada data gitar tersimpan di memori.");
    console.log("---------------------------------------");
    return;
  }

  // Menggunakan perulangan for...of untuk menelusuri seluruh elemen array daftarGitar
  for (const gitar of daftarGitar) {
    // Menentukan label status menggunakan properti boolean tersedia
    const labelStatus: string = gitar.tersedia ? "Tersedia" : "Habis";
    console.log(
      `[${gitar.id}] ${gitar.nama} | Merek: ${gitar.merek} (${gitar.kategori}) - Rp${gitar.harga.toLocaleString("id-ID")} | Stok: ${gitar.stok} | Status: ${labelStatus}`
    );
  }
  console.log("---------------------------------------");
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

    // Validasi agar ID tidak kosong dan belum dipakai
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

  // 4. Input dan validasi kategori gitar menggunakan seleksi kondisi bersarang 3 tingkat (if -> switch -> if)
  let kategoriBaru: string = "";
  let kategoriValid: boolean = false;

  while (!kategoriValid) {
    console.log("Pilih Kategori Gitar: [1] Akustik | [2] Elektrik | [3] Bass");
    const pilihKategori: string = (await tanya("Masukkan pilihan kategori (1-3): ")).trim();

    // Tingkat 1: seleksi kondisi if/else untuk mengecek input kosong
    if (pilihKategori === "") {
      console.log("[Error] Pilihan kategori tidak boleh kosong!");
    } else {
      // Tingkat 2: seleksi kondisi switch di dalam blok else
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
          // Tingkat 3: seleksi kondisi if/else di dalam blok default pada switch
          if (isNaN(Number(pilihKategori))) {
            console.log("[Error] Pilihan kategori harus berupa angka (1, 2, atau 3), bukan teks!");
          } else {
            console.log("[Error] Pilihan kategori di luar jangkauan! Masukkan angka 1, 2, atau 3.");
          }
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
      // Validasi menggunakan operator logika OR (||) dan perbandingan kurang dari sama dengan (<=)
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
      // Validasi bilangan bulat non-negatif menggunakan operator logika NOT (!) dan AND (&&)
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
// BAGIAN 4: FITUR UTAMA - READ (TAMPIL SELURUH DATA & DETAIL BERDASARKAN ID)
// ============================================================================

// 4A. Fungsi untuk menampilkan seluruh data gitar lengkap beserta rekapitulasi aset
function tampilkanSeluruhDataGitar(): void {
  console.log("\n====================================================");
  console.log("          DAFTAR SELURUH DATA GITAR (READ)          ");
  console.log("====================================================");

  // Penanganan kondisi data kosong sebelum melakukan iterasi
  if (daftarGitar.length === 0) {
    console.log("[Info] Data gitar masih kosong!");
    console.log("Belum ada data gitar yang tersimpan di dalam katalog.");
    console.log("Silakan tambahkan data terlebih dahulu melalui Menu [1] Tambah Data Gitar.");
    console.log("====================================================");
    return;
  }

  let totalUnitStok: number = 0;
  let totalNilaiSeluruhAset: number = 0;
  let jumlahTersedia: number = 0;

  // Menelusuri seluruh data gitar menggunakan perulangan for
  for (let i: number = 0; i < daftarGitar.length; i++) {
    const gitar: Gitar | undefined = daftarGitar[i];
    if (gitar !== undefined) {
      const nilaiAsetItem: number = hitungTotalNilaiStok(gitar.harga, gitar.stok);
      const labelStatus: string = gitar.tersedia ? "Tersedia" : "Habis";

      // Menggunakan operator compound penjumlahan (+=)
      totalUnitStok += gitar.stok;
      totalNilaiSeluruhAset += nilaiAsetItem;
      if (gitar.tersedia) {
        jumlahTersedia += 1;
      }

      console.log(`${i + 1}. [${gitar.id}] ${gitar.nama}`);
      console.log(`   Merek / Kategori : ${gitar.merek} | ${gitar.kategori}`);
      console.log(`   Harga Satuan     : Rp${gitar.harga.toLocaleString("id-ID")}`);
      console.log(`   Stok & Status    : ${gitar.stok} unit (${labelStatus} | tersedia: ${gitar.tersedia})`);
      console.log(`   Total Nilai Aset : Rp${nilaiAsetItem.toLocaleString("id-ID")}`);
      console.log("----------------------------------------------------");
    }
  }

  // Menggunakan operator aritmatika pengurangan (-) untuk menghitung model yang stoknya habis
  const jumlahHabis: number = daftarGitar.length - jumlahTersedia;
  console.log(`Total Model Gitar       : ${daftarGitar.length} model (${jumlahTersedia} Tersedia, ${jumlahHabis} Habis)`);
  console.log(`Total Keseluruhan Stok  : ${totalUnitStok} unit`);
  console.log(`Total Nilai Aset Katalog: Rp${totalNilaiSeluruhAset.toLocaleString("id-ID")}`);
  console.log("====================================================");
}

// 4B. Fungsi untuk mencari dan menampilkan detail lengkap satu gitar berdasarkan ID
async function tampilkanDetailGitarById(): Promise<void> {
  console.log("\n====================================================");
  console.log("        DETAIL DATA GITAR BERDASARKAN ID            ");
  console.log("====================================================");

  // Penanganan kondisi data kosong agar pengguna tidak terjebak mencari pada katalog kosong
  if (daftarGitar.length === 0) {
    console.log("[Info] Data gitar masih kosong! Tidak ada data yang dapat dicari.");
    console.log("Silakan tambahkan data terlebih dahulu melalui Menu [1] Tambah Data Gitar.");
    console.log("====================================================");
    return;
  }

  // Mengumpulkan seluruh ID tersedia menggunakan method forEach sebagai referensi pencarian
  const daftarIdTersedia: string[] = [];
  daftarGitar.forEach((item: Gitar) => {
    daftarIdTersedia.push(item.id);
  });
  console.log(`ID Gitar Tersedia di Katalog: ${daftarIdTersedia.join(", ")}`);
  console.log("----------------------------------------------------");

  // Validasi input ID pencarian tidak boleh kosong
  let idPencarian: string = "";
  let inputValid: boolean = false;

  while (!inputValid) {
    const inputMentah: string = (
      await tanya('Masukkan ID Gitar yang ingin dilihat (atau ketik "0" untuk batal): ')
    ).trim();

    if (inputMentah === "") {
      console.log("[Error] ID gitar pencarian tidak boleh kosong!");
    } else {
      idPencarian = inputMentah;
      inputValid = true;
    }
  }

  // Membatalkan pencarian jika pengguna mengetik 0
  if (idPencarian === "0") {
    console.log("[Info] Pencarian detail gitar dibatalkan.");
    return;
  }

  // Mencari data gitar menggunakan fungsi bantu cariGitarById (memakai Array.find)
  const gitarDitemukan: Gitar | undefined = cariGitarById(idPencarian);

  // Penanganan jika ID gitar tidak ditemukan di dalam array
  if (gitarDitemukan === undefined) {
    console.log(`\n[Info] Data gitar dengan ID "${idPencarian.toUpperCase()}" tidak ditemukan!`);
    console.log("Pastikan ID yang dimasukkan sesuai dengan daftar ID di katalog.");
    return;
  }

  // Menghitung total nilai aset stok untuk gitar yang ditemukan
  const totalNilaiAset: number = hitungTotalNilaiStok(gitarDitemukan.harga, gitarDitemukan.stok);
  const labelStatus: string = gitarDitemukan.tersedia ? "Tersedia (Siap Dijual)" : "Habis (Perlu Restock)";

  // Menampilkan rincian lengkap data gitar
  console.log("\n----------------------------------------------------");
  console.log("              RINCIAN SPESIFIKASI GITAR             ");
  console.log("----------------------------------------------------");
  console.log(`ID Gitar          : ${gitarDitemukan.id}`);
  console.log(`Nama Model        : ${gitarDitemukan.nama}`);
  console.log(`Merek Pabrikan    : ${gitarDitemukan.merek}`);
  console.log(`Kategori          : ${gitarDitemukan.kategori}`);
  console.log(`Harga Satuan      : Rp${gitarDitemukan.harga.toLocaleString("id-ID")}`);
  console.log(`Jumlah Stok       : ${gitarDitemukan.stok} unit`);
  console.log(`Status Boolean    : ${gitarDitemukan.tersedia}`);
  console.log(`Keterangan Stok   : ${labelStatus}`);
  console.log(`Total Nilai Aset  : Rp${totalNilaiAset.toLocaleString("id-ID")}`);
  console.log("----------------------------------------------------");
}

// 4C. Sub-menu interaktif untuk fitur Read (Tampil Seluruh Data & Detail berdasarkan ID)
async function menuReadGitar(): Promise<void> {
  let beradaDiMenuRead: boolean = true;

  while (beradaDiMenuRead) {
    console.log("\n====================================================");
    console.log("            MENU LIHAT DATA GITAR (READ)            ");
    console.log("====================================================");
    console.log(" [1] Tampilkan Seluruh Data Gitar");
    console.log(" [2] Lihat Detail Gitar Berdasarkan ID");
    console.log(" [0] Kembali ke Menu Utama");
    console.log("====================================================");

    const pilihanSubMenu: string = (await tanya("Pilih opsi Read [0-2]: ")).trim();

    if (pilihanSubMenu === "") {
      console.log("[Error] Pilihan tidak boleh kosong! Masukkan angka 0, 1, atau 2.");
    } else {
      switch (pilihanSubMenu) {
        case "1":
          tampilkanSeluruhDataGitar();
          await tanya("\nTekan Enter untuk kembali ke Menu Read...");
          break;
        case "2":
          await tampilkanDetailGitarById();
          await tanya("\nTekan Enter untuk kembali ke Menu Read...");
          break;
        case "0":
          beradaDiMenuRead = false;
          break;
        default:
          console.log(`[Error] Pilihan "${pilihanSubMenu}" tidak valid! Masukkan angka 0, 1, atau 2.`);
          break;
      }
    }
  }
}

// ============================================================================
// BAGIAN 5: FITUR UTAMA - UPDATE (UBAH DATA GITAR)
// ============================================================================

// Fungsi untuk mengubah data gitar yang sudah ada berdasarkan ID (mendukung lewati kolom dengan Enter)
async function updateGitar(): Promise<void> {
  console.log("\n====================================================");
  console.log("            UBAH DATA GITAR (UPDATE)                ");
  console.log("====================================================");

  // Penanganan kondisi data kosong sebelum melakukan pencarian update
  if (daftarGitar.length === 0) {
    console.log("[Info] Data gitar masih kosong! Tidak ada data yang dapat diubah.");
    console.log("Silakan tambahkan data terlebih dahulu melalui Menu [1] Tambah Data Gitar.");
    console.log("====================================================");
    return;
  }

  // Menampilkan ringkasan daftar gitar agar pengguna dapat melihat ID yang tersedia
  tampilkanRingkasanGitar();

  // Validasi input ID target update tidak boleh kosong
  let idTarget: string = "";
  let inputIdValid: boolean = false;

  while (!inputIdValid) {
    const inputMentah: string = (
      await tanya('Masukkan ID Gitar yang ingin diubah (atau ketik "0" untuk batal): ')
    ).trim();

    if (inputMentah === "") {
      console.log("[Error] ID gitar tidak boleh kosong!");
    } else {
      idTarget = inputMentah;
      inputIdValid = true;
    }
  }

  // Membatalkan proses jika pengguna mengetik 0
  if (idTarget === "0") {
    console.log("[Info] Proses ubah data gitar dibatalkan.");
    return;
  }

  // Mencari posisi index gitar di dalam array daftarGitar menggunakan Array.findIndex
  const indexTarget: number = cariIndexGitarById(idTarget);
  const gitarTarget: Gitar | undefined = indexTarget !== -1 ? daftarGitar[indexTarget] : undefined;

  if (indexTarget === -1 || gitarTarget === undefined) {
    console.log(`\n[Info] Data gitar dengan ID "${idTarget.toUpperCase()}" tidak ditemukan!`);
    console.log("Pastikan ID yang dimasukkan sesuai dengan daftar di katalog.");
    return;
  }

  // Menampilkan nilai data gitar lama terlebih dahulu sebelum diubah
  console.log("\n----------------------------------------------------");
  console.log("               DATA GITAR SAAT INI                  ");
  console.log("----------------------------------------------------");
  console.log(`ID Gitar          : ${gitarTarget.id}`);
  console.log(`Nama Model        : ${gitarTarget.nama}`);
  console.log(`Merek Pabrikan    : ${gitarTarget.merek}`);
  console.log(`Kategori          : ${gitarTarget.kategori}`);
  console.log(`Harga Satuan      : Rp${gitarTarget.harga.toLocaleString("id-ID")}`);
  console.log(`Jumlah Stok       : ${gitarTarget.stok} unit`);
  console.log(`Status Tersedia   : ${gitarTarget.tersedia ? "Tersedia" : "Habis"} (${gitarTarget.tersedia})`);
  console.log("----------------------------------------------------");

  // Menampilkan opsi bagian data yang ingin diubah
  console.log("Pilih bagian data yang ingin diubah:");
  console.log(" [1] Nama Model Gitar");
  console.log(" [2] Merek Gitar");
  console.log(" [3] Kategori Gitar");
  console.log(" [4] Harga Satuan Gitar");
  console.log(" [5] Jumlah Stok Gitar");
  console.log(" [6] Ubah Semua Data Gitar (Tekan Enter untuk lewati kolom)");
  console.log(" [0] Batal Ubah Data");
  console.log("----------------------------------------------------");

  let pilihanUpdate: string = "";
  let pilihanValid: boolean = false;

  while (!pilihanValid) {
    const inputPilihan: string = (await tanya("Masukkan pilihan update [0-6]: ")).trim();
    if (["0", "1", "2", "3", "4", "5", "6"].includes(inputPilihan)) {
      pilihanUpdate = inputPilihan;
      pilihanValid = true;
    } else {
      console.log("[Error] Pilihan tidak valid! Masukkan angka 0 sampai 6.");
    }
  }

  if (pilihanUpdate === "0") {
    console.log("[Info] Proses ubah data gitar dibatalkan.");
    return;
  }

  // Helper lokal untuk meminta input nama baru (tekan Enter untuk mempertahankan nilai lama)
  const inputNamaBaru = async (): Promise<string> => {
    const nilai: string = (
      await tanya(`Masukkan Nama Model baru [Lama: ${gitarTarget.nama}] (Enter untuk lewati): `)
    ).trim();
    return nilai === "" ? gitarTarget.nama : nilai;
  };

  // Helper lokal untuk meminta input merek baru (tekan Enter untuk mempertahankan nilai lama)
  const inputMerekBaru = async (): Promise<string> => {
    const nilai: string = (
      await tanya(`Masukkan Merek baru [Lama: ${gitarTarget.merek}] (Enter untuk lewati): `)
    ).trim();
    return nilai === "" ? gitarTarget.merek : nilai;
  };

  // Helper lokal untuk meminta input kategori baru (tekan Enter untuk mempertahankan nilai lama)
  const inputKategoriBaru = async (): Promise<string> => {
    while (true) {
      console.log(`Kategori saat ini: ${gitarTarget.kategori}`);
      console.log("Pilih Kategori Baru: [1] Akustik | [2] Elektrik | [3] Bass | [Enter] Lewati");
      const pilih: string = (await tanya("Masukkan pilihan kategori (1-3 / Enter): ")).trim();
      if (pilih === "") return gitarTarget.kategori;
      if (pilih === "1") return "Akustik";
      if (pilih === "2") return "Elektrik";
      if (pilih === "3") return "Bass";
      console.log("[Error] Pilihan kategori tidak valid! Masukkan 1, 2, 3, atau tekan Enter untuk melewati.");
    }
  };

  // Helper lokal untuk meminta input harga baru dengan validasi (tekan Enter untuk melewati)
  const inputHargaBaru = async (): Promise<number> => {
    while (true) {
      const raw: string = (
        await tanya(`Masukkan Harga Satuan baru [Lama: Rp${gitarTarget.harga.toLocaleString("id-ID")}] (Enter untuk lewati): `)
      ).trim();
      if (raw === "") return gitarTarget.harga;
      const angka: number = Number(raw);
      if (!isNaN(angka) && angka > 0) return angka;
      console.log("[Error] Harga harus berupa angka valid lebih dari 0!");
    }
  };

  // Helper lokal untuk meminta input stok baru dengan validasi (tekan Enter untuk melewati)
  const inputStokBaru = async (): Promise<number> => {
    while (true) {
      const raw: string = (
        await tanya(`Masukkan Jumlah Stok baru [Lama: ${gitarTarget.stok} unit] (Enter untuk lewati): `)
      ).trim();
      if (raw === "") return gitarTarget.stok;
      const angka: number = Number(raw);
      if (!isNaN(angka) && Number.isInteger(angka) && angka >= 0) return angka;
      console.log("[Error] Stok harus berupa bilangan bulat yang valid dan tidak negatif (minimal 0)!");
    }
  };

  // Menerapkan perubahan sesuai pilihan pengguna
  switch (pilihanUpdate) {
    case "1":
      gitarTarget.nama = await inputNamaBaru();
      break;
    case "2":
      gitarTarget.merek = await inputMerekBaru();
      break;
    case "3":
      gitarTarget.kategori = await inputKategoriBaru();
      break;
    case "4":
      gitarTarget.harga = await inputHargaBaru();
      break;
    case "5": {
      const stokBaru: number = await inputStokBaru();
      gitarTarget.stok = stokBaru;
      // Menyinkronkan status boolean tersedia secara otomatis berdasarkan jumlah stok terbaru
      gitarTarget.tersedia = stokBaru > 0;
      break;
    }
    case "6": {
      gitarTarget.nama = await inputNamaBaru();
      gitarTarget.merek = await inputMerekBaru();
      gitarTarget.kategori = await inputKategoriBaru();
      gitarTarget.harga = await inputHargaBaru();
      const stokBaru: number = await inputStokBaru();
      gitarTarget.stok = stokBaru;
      gitarTarget.tersedia = stokBaru > 0;
      break;
    }
  }

  const totalNilaiAsetBaru: number = hitungTotalNilaiStok(gitarTarget.harga, gitarTarget.stok);

  // Menampilkan konfirmasi keberhasilan update data
  console.log(`\n[Sukses] Data gitar "${gitarTarget.id}" berhasil diperbarui!`);
  console.log(`- ID Gitar        : ${gitarTarget.id}`);
  console.log(`- Nama Model      : ${gitarTarget.nama}`);
  console.log(`- Merek           : ${gitarTarget.merek}`);
  console.log(`- Kategori        : ${gitarTarget.kategori}`);
  console.log(`- Harga Satuan    : Rp${gitarTarget.harga.toLocaleString("id-ID")}`);
  console.log(`- Jumlah Stok     : ${gitarTarget.stok} unit`);
  console.log(`- Status Tersedia : ${gitarTarget.tersedia}`);
  console.log(`- Total Nilai Aset: Rp${totalNilaiAsetBaru.toLocaleString("id-ID")}`);

  tampilkanRingkasanGitar();
}

// ============================================================================
// BAGIAN 6: FITUR UTAMA - DELETE (HAPUS DATA GITAR)
// ============================================================================

// Fungsi untuk menghapus data gitar dari array daftarGitar berdasarkan ID dengan konfirmasi
async function deleteGitar(): Promise<void> {
  console.log("\n====================================================");
  console.log("            HAPUS DATA GITAR (DELETE)               ");
  console.log("====================================================");

  // Penanganan kondisi data kosong sebelum melakukan penghapusan
  if (daftarGitar.length === 0) {
    console.log("[Info] Data gitar masih kosong! Tidak ada data yang dapat dihapus.");
    console.log("====================================================");
    return;
  }

  // Menampilkan ringkasan daftar gitar agar pengguna dapat melihat ID yang tersedia
  tampilkanRingkasanGitar();

  // Validasi input ID target penghapusan tidak boleh kosong
  let idHapus: string = "";
  let inputIdValid: boolean = false;

  while (!inputIdValid) {
    const inputMentah: string = (
      await tanya('Masukkan ID Gitar yang ingin dihapus (atau ketik "0" untuk batal): ')
    ).trim();

    if (inputMentah === "") {
      console.log("[Error] ID gitar tidak boleh kosong!");
    } else {
      idHapus = inputMentah;
      inputIdValid = true;
    }
  }

  // Membatalkan proses jika pengguna mengetik 0
  if (idHapus === "0") {
    console.log("[Info] Proses penghapusan data gitar dibatalkan.");
    return;
  }

  // Mencari posisi index gitar yang akan dihapus
  const indexHapus: number = cariIndexGitarById(idHapus);
  const gitarHapus: Gitar | undefined = indexHapus !== -1 ? daftarGitar[indexHapus] : undefined;

  if (indexHapus === -1 || gitarHapus === undefined) {
    console.log(`\n[Info] Data gitar dengan ID "${idHapus.toUpperCase()}" tidak ditemukan!`);
    console.log("Pastikan ID yang dimasukkan sesuai dengan daftar di katalog.");
    return;
  }

  // Menampilkan rincian data gitar yang akan dihapus sebagai bahan verifikasi pengguna
  console.log("\n----------------------------------------------------");
  console.log("            DATA GITAR YANG AKAN DIHAPUS            ");
  console.log("----------------------------------------------------");
  console.log(`ID Gitar          : ${gitarHapus.id}`);
  console.log(`Nama Model        : ${gitarHapus.nama}`);
  console.log(`Merek / Kategori  : ${gitarHapus.merek} | ${gitarHapus.kategori}`);
  console.log(`Harga Satuan      : Rp${gitarHapus.harga.toLocaleString("id-ID")}`);
  console.log(`Jumlah Stok       : ${gitarHapus.stok} unit`);
  console.log("----------------------------------------------------");

  // Meminta konfirmasi penghapusan kepada pengguna (Y/N)
  let konfirmasiValid: boolean = false;
  let jadiHapus: boolean = false;

  while (!konfirmasiValid) {
    const jawaban: string = (
      await tanya(`Apakah Anda yakin ingin menghapus "${gitarHapus.nama}" (${gitarHapus.id})? (y/n): `)
    )
      .trim()
      .toLowerCase();

    if (jawaban === "y" || jawaban === "ya") {
      jadiHapus = true;
      konfirmasiValid = true;
    } else if (jawaban === "n" || jawaban === "tidak") {
      jadiHapus = false;
      konfirmasiValid = true;
    } else {
      console.log('[Error] Jawaban tidak valid! Ketik "y" untuk menghapus atau "n" untuk membatalkan.');
    }
  }

  if (jadiHapus) {
    // Menghapus elemen array pada posisi indexHapus menggunakan method splice
    daftarGitar.splice(indexHapus, 1);
    console.log(`\n[Sukses] Data gitar "${gitarHapus.nama}" (${gitarHapus.id}) berhasil dihapus!`);
    console.log(`Sisa model gitar di katalog: ${daftarGitar.length} model.`);
    tampilkanRingkasanGitar();
  } else {
    console.log("\n[Info] Penghapusan data gitar dibatalkan. Data tetap tersimpan di katalog.");
  }
}

// ============================================================================
// BAGIAN 7: FITUR UTAMA - SEARCH (PENCARIAN KATA KUNCI & FILTER)
// ============================================================================

// Fungsi bantu untuk menampilkan hasil pencarian atau filter secara rapi
function tampilkanHasilPencarian(hasilPencarian: Gitar[], keteranganKriteria: string): void {
  console.log("\n====================================================");
  console.log("               HASIL PENCARIAN GITAR                ");
  console.log("====================================================");
  console.log(`Kriteria : ${keteranganKriteria}`);
  console.log("----------------------------------------------------");

  if (hasilPencarian.length === 0) {
    console.log("[Info] Tidak ditemukan data gitar yang sesuai dengan kriteria tersebut.");
    console.log("====================================================");
    return;
  }

  let totalUnitDitemukan: number = 0;

  for (let i: number = 0; i < hasilPencarian.length; i++) {
    const gitar: Gitar | undefined = hasilPencarian[i];
    if (gitar !== undefined) {
      const labelStatus: string = gitar.tersedia ? "Tersedia" : "Habis";
      const nilaiAset: number = hitungTotalNilaiStok(gitar.harga, gitar.stok);
      totalUnitDitemukan += gitar.stok;

      console.log(`${i + 1}. [${gitar.id}] ${gitar.nama}`);
      console.log(`   Merek / Kategori : ${gitar.merek} | ${gitar.kategori}`);
      console.log(`   Harga Satuan     : Rp${gitar.harga.toLocaleString("id-ID")}`);
      console.log(`   Stok & Status    : ${gitar.stok} unit (${labelStatus})`);
      console.log(`   Total Nilai Aset : Rp${nilaiAset.toLocaleString("id-ID")}`);
      console.log("----------------------------------------------------");
    }
  }

  console.log(`Ditemukan : ${hasilPencarian.length} model gitar (Total stok: ${totalUnitDitemukan} unit)`);
  console.log("====================================================");
}

// 7A. Pencarian berdasarkan kata kunci (case-insensitive) menggunakan Array.filter
async function cariGitarByKataKunci(): Promise<void> {
  console.log("\n--- Cari Gitar Berdasarkan Kata Kunci ---");

  let kataKunci: string = "";
  let inputValid: boolean = false;

  while (!inputValid) {
    const inputMentah: string = (
      await tanya('Masukkan kata kunci (Nama / Merek / ID, atau "0" untuk batal): ')
    ).trim();

    if (inputMentah === "") {
      console.log("[Error] Kata kunci pencarian tidak boleh kosong!");
    } else {
      kataKunci = inputMentah;
      inputValid = true;
    }
  }

  if (kataKunci === "0") {
    console.log("[Info] Pencarian berdasarkan kata kunci dibatalkan.");
    return;
  }

  const keywordLower: string = kataKunci.toLowerCase();

  // Menggunakan operasi array filter untuk menyaring data berdasarkan kata kunci (case-insensitive)
  const hasilCocok: Gitar[] = daftarGitar.filter((gitar: Gitar) => {
    const cocokNama: boolean = gitar.nama.toLowerCase().includes(keywordLower);
    const cocokMerek: boolean = gitar.merek.toLowerCase().includes(keywordLower);
    const cocokId: boolean = gitar.id.toLowerCase().includes(keywordLower);
    return cocokNama || cocokMerek || cocokId;
  });

  tampilkanHasilPencarian(hasilCocok, `Kata kunci "${kataKunci}"`);
}

// 7B. Filter berdasarkan kategori gitar dan status ketersediaan stok menggunakan Array.filter
async function filterGitarByKategoriDanStatus(): Promise<void> {
  console.log("\n--- Filter Gitar Berdasarkan Kategori & Status ---");

  // 1. Memilih filter kategori
  let filterKategori: string = "";
  let kategoriValid: boolean = false;

  while (!kategoriValid) {
    console.log("Pilih Filter Kategori: [1] Semua | [2] Akustik | [3] Elektrik | [4] Bass");
    const pilihKat: string = (await tanya("Masukkan pilihan kategori [1-4]: ")).trim();

    switch (pilihKat) {
      case "1":
        filterKategori = "Semua";
        kategoriValid = true;
        break;
      case "2":
        filterKategori = "Akustik";
        kategoriValid = true;
        break;
      case "3":
        filterKategori = "Elektrik";
        kategoriValid = true;
        break;
      case "4":
        filterKategori = "Bass";
        kategoriValid = true;
        break;
      default:
        console.log("[Error] Pilihan kategori tidak valid! Masukkan angka 1 sampai 4.");
        break;
    }
  }

  // 2. Memilih filter status ketersediaan
  let filterStatus: string = "";
  let statusValid: boolean = false;

  while (!statusValid) {
    console.log("Pilih Filter Status  : [1] Semua | [2] Tersedia (Stok > 0) | [3] Habis (Stok = 0)");
    const pilihStat: string = (await tanya("Masukkan pilihan status [1-3]: ")).trim();

    switch (pilihStat) {
      case "1":
        filterStatus = "Semua";
        statusValid = true;
        break;
      case "2":
        filterStatus = "Tersedia";
        statusValid = true;
        break;
      case "3":
        filterStatus = "Habis";
        statusValid = true;
        break;
      default:
        console.log("[Error] Pilihan status tidak valid! Masukkan angka 1 sampai 3.");
        break;
    }
  }

  // Menggunakan operasi array filter untuk menyaring berdasarkan kategori dan status
  const hasilFilter: Gitar[] = daftarGitar.filter((gitar: Gitar) => {
    const sesuaiKategori: boolean =
      filterKategori === "Semua" || gitar.kategori.toLowerCase() === filterKategori.toLowerCase();

    const sesuaiStatus: boolean =
      filterStatus === "Semua" ||
      (filterStatus === "Tersedia" && gitar.tersedia) ||
      (filterStatus === "Habis" && !gitar.tersedia);

    return sesuaiKategori && sesuaiStatus;
  });

  tampilkanHasilPencarian(
    hasilFilter,
    `Kategori: ${filterKategori} | Status: ${filterStatus}`
  );
}

// 7C. Filter berdasarkan rentang harga (harga minimum - harga maksimum) menggunakan Array.filter
async function filterGitarByRentangHarga(): Promise<void> {
  console.log("\n--- Filter Gitar Berdasarkan Rentang Harga ---");

  let hargaMin: number = 0;
  let minValid: boolean = false;

  while (!minValid) {
    const rawMin: string = (await tanya("Masukkan Harga Minimum (Rp) [Tekan Enter untuk 0]: ")).trim();
    if (rawMin === "") {
      hargaMin = 0;
      minValid = true;
    } else {
      const angkaMin: number = Number(rawMin);
      if (!isNaN(angkaMin) && angkaMin >= 0) {
        hargaMin = angkaMin;
        minValid = true;
      } else {
        console.log("[Error] Harga minimum harus berupa angka valid minimal 0!");
      }
    }
  }

  let hargaMax: number = 0;
  let maxValid: boolean = false;

  while (!maxValid) {
    const rawMax: string = (await tanya("Masukkan Harga Maksimum (Rp): ")).trim();
    if (rawMax === "") {
      console.log("[Error] Harga maksimum tidak boleh kosong!");
    } else {
      const angkaMax: number = Number(rawMax);
      if (isNaN(angkaMax) || angkaMax <= 0) {
        console.log("[Error] Harga maksimum harus berupa angka valid lebih dari 0!");
      } else if (angkaMax < hargaMin) {
        console.log(
          `[Error] Harga maksimum tidak boleh lebih kecil dari harga minimum (Rp${hargaMin.toLocaleString("id-ID")})!`
        );
      } else {
        hargaMax = angkaMax;
        maxValid = true;
      }
    }
  }

  // Menggunakan operasi array filter untuk menyaring gitar dalam rentang harga
  const hasilHarga: Gitar[] = daftarGitar.filter(
    (gitar: Gitar) => gitar.harga >= hargaMin && gitar.harga <= hargaMax
  );

  tampilkanHasilPencarian(
    hasilHarga,
    `Rentang Harga: Rp${hargaMin.toLocaleString("id-ID")} - Rp${hargaMax.toLocaleString("id-ID")}`
  );
}

// 7D. Pencarian kombinasi: kata kunci (case-insensitive) + filter kategori, status & batas harga
async function cariGitarKombinasi(): Promise<void> {
  console.log("\n--- Pencarian Kombinasi (Kata Kunci + Multi-Filter) ---");

  // 1. Kata kunci opsional (kosongkan jika ingin menampilkan semua kata kunci)
  const kataKunci: string = (
    await tanya("Masukkan Kata Kunci Nama/Merek (Tekan Enter untuk lewati): ")
  ).trim();

  // 2. Filter kategori
  let filterKategori: string = "";
  let kategoriValid: boolean = false;

  while (!kategoriValid) {
    console.log("Pilih Kategori : [1] Semua | [2] Akustik | [3] Elektrik | [4] Bass");
    const pilihKat: string = (await tanya("Pilihan kategori [1-4]: ")).trim();
    if (pilihKat === "1") {
      filterKategori = "Semua";
      kategoriValid = true;
    } else if (pilihKat === "2") {
      filterKategori = "Akustik";
      kategoriValid = true;
    } else if (pilihKat === "3") {
      filterKategori = "Elektrik";
      kategoriValid = true;
    } else if (pilihKat === "4") {
      filterKategori = "Bass";
      kategoriValid = true;
    } else {
      console.log("[Error] Pilihan tidak valid! Masukkan angka 1 sampai 4.");
    }
  }

  // 3. Filter status ketersediaan
  let filterStatus: string = "";
  let statusValid: boolean = false;

  while (!statusValid) {
    console.log("Pilih Status   : [1] Semua | [2] Hanya Tersedia | [3] Hanya Habis");
    const pilihStat: string = (await tanya("Pilihan status [1-3]: ")).trim();
    if (pilihStat === "1") {
      filterStatus = "Semua";
      statusValid = true;
    } else if (pilihStat === "2") {
      filterStatus = "Tersedia";
      statusValid = true;
    } else if (pilihStat === "3") {
      filterStatus = "Habis";
      statusValid = true;
    } else {
      console.log("[Error] Pilihan tidak valid! Masukkan angka 1 sampai 3.");
    }
  }

  // 4. Filter batas harga maksimal opsional
  let batasHargaMax: number | null = null;
  let hargaValid: boolean = false;

  while (!hargaValid) {
    const rawMax: string = (
      await tanya("Masukkan Batas Harga Maksimal Rp (Tekan Enter untuk tanpa batas): ")
    ).trim();

    if (rawMax === "") {
      batasHargaMax = null;
      hargaValid = true;
    } else {
      const angkaMax: number = Number(rawMax);
      if (!isNaN(angkaMax) && angkaMax > 0) {
        batasHargaMax = angkaMax;
        hargaValid = true;
      } else {
        console.log("[Error] Batas harga harus berupa angka valid lebih dari 0!");
      }
    }
  }

  const keywordLower: string = kataKunci.toLowerCase();

  // Menggunakan operasi array filter untuk menggabungkan semua kondisi pencarian
  const hasilKombinasi: Gitar[] = daftarGitar.filter((gitar: Gitar) => {
    const cocokKeyword: boolean =
      keywordLower === "" ||
      gitar.nama.toLowerCase().includes(keywordLower) ||
      gitar.merek.toLowerCase().includes(keywordLower) ||
      gitar.id.toLowerCase().includes(keywordLower);

    const cocokKategori: boolean =
      filterKategori === "Semua" || gitar.kategori.toLowerCase() === filterKategori.toLowerCase();

    const cocokStatus: boolean =
      filterStatus === "Semua" ||
      (filterStatus === "Tersedia" && gitar.tersedia) ||
      (filterStatus === "Habis" && !gitar.tersedia);

    const cocokHarga: boolean = batasHargaMax === null || gitar.harga <= batasHargaMax;

    return cocokKeyword && cocokKategori && cocokStatus && cocokHarga;
  });

  const labelKeyword: string = kataKunci === "" ? "Semua" : `"${kataKunci}"`;
  const labelHarga: string =
    batasHargaMax === null ? "Tanpa Batas" : `<= Rp${batasHargaMax.toLocaleString("id-ID")}`;

  tampilkanHasilPencarian(
    hasilKombinasi,
    `Keyword: ${labelKeyword} | Kategori: ${filterKategori} | Status: ${filterStatus} | Harga: ${labelHarga}`
  );
}

// 7E. Sub-menu interaktif untuk fitur Search (Kata Kunci + Filter)
async function menuSearchGitar(): Promise<void> {
  if (daftarGitar.length === 0) {
    console.log("\n====================================================");
    console.log("           MENU CARI & FILTER GITAR (SEARCH)        ");
    console.log("====================================================");
    console.log("[Info] Data gitar masih kosong! Tidak ada data yang dapat dicari.");
    console.log("Silakan tambahkan data terlebih dahulu melalui Menu [1] Tambah Data Gitar.");
    console.log("====================================================");
    await tanya("\nTekan Enter untuk kembali ke Menu Utama...");
    return;
  }

  let beradaDiMenuSearch: boolean = true;

  while (beradaDiMenuSearch) {
    console.log("\n====================================================");
    console.log("           MENU CARI & FILTER GITAR (SEARCH)        ");
    console.log("====================================================");
    console.log(" [1] Cari Berdasarkan Kata Kunci (Nama / Merek / ID)");
    console.log(" [2] Filter Berdasarkan Kategori & Status Stok");
    console.log(" [3] Filter Berdasarkan Rentang Harga");
    console.log(" [4] Pencarian Kombinasi (Kata Kunci + Multi-Filter)");
    console.log(" [0] Kembali ke Menu Utama");
    console.log("====================================================");

    const pilihanSearch: string = (await tanya("Pilih opsi Search [0-4]: ")).trim();

    if (pilihanSearch === "") {
      console.log("[Error] Pilihan tidak boleh kosong! Masukkan angka 0 sampai 4.");
    } else {
      switch (pilihanSearch) {
        case "1":
          await cariGitarByKataKunci();
          await tanya("\nTekan Enter untuk kembali ke Menu Search...");
          break;
        case "2":
          await filterGitarByKategoriDanStatus();
          await tanya("\nTekan Enter untuk kembali ke Menu Search...");
          break;
        case "3":
          await filterGitarByRentangHarga();
          await tanya("\nTekan Enter untuk kembali ke Menu Search...");
          break;
        case "4":
          await cariGitarKombinasi();
          await tanya("\nTekan Enter untuk kembali ke Menu Search...");
          break;
        case "0":
          beradaDiMenuSearch = false;
          break;
        default:
          console.log(`[Error] Pilihan "${pilihanSearch}" tidak valid! Masukkan angka 0 sampai 4.`);
          break;
      }
    }
  }
}

// ============================================================================
// BAGIAN 8: TAMPILAN MENU UTAMA & PENANGANAN INPUT MENU TIDAK VALID
// ============================================================================

// Fungsi untuk menampilkan tampilan antarmuka Menu Utama beserta ringkasan inventaris
function tampilkanMenuUtama(): void {
  // Menghitung jumlah model gitar yang statusnya tersedia menggunakan Array.filter
  const jumlahModelTersedia: number = daftarGitar.filter((gitar: Gitar) => gitar.tersedia).length;

  console.log("\n====================================================");
  console.log("           SISTEM MANAJEMEN TOKO GITAR              ");
  console.log("                    MENU UTAMA                      ");
  console.log("====================================================");
  console.log(` Info Katalog : ${daftarGitar.length} Model Gitar (${jumlahModelTersedia} Tersedia)`);
  console.log("----------------------------------------------------");
  console.log(" [1] Tambah Data Gitar (Create)");
  console.log(" [2] Lihat Data Gitar (Read: Semua & Detail ID)");
  console.log(" [3] Ubah Data Gitar (Update)");
  console.log(" [4] Hapus Data Gitar (Delete)");
  console.log(" [5] Cari & Filter Data Gitar (Search)");
  console.log(" [0] Keluar dari Program");
  console.log("====================================================");
}

// Fungsi untuk memvalidasi input menu pengguna sebelum diproses
async function mintaPilihanMenuValid(): Promise<string> {
  while (true) {
    const inputMentah: string = (await tanya("Pilih menu [0-5]: ")).trim();

    // 1. Menangani input kosong
    if (inputMentah === "") {
      console.log("[Error] Pilihan menu tidak boleh kosong! Silakan masukkan angka 0 sampai 5.\n");
      continue;
    }

    // 2. Menangani input yang bukan angka atau bukan bilangan bulat
    const angkaMenu: number = Number(inputMentah);
    if (isNaN(angkaMenu) || !Number.isInteger(angkaMenu)) {
      console.log(`[Error] Input "${inputMentah}" tidak valid! Masukkan angka bulat (0 sampai 5).\n`);
      continue;
    }

    // 3. Menangani angka di luar rentang pilihan menu yang tersedia
    if (angkaMenu < 0 || angkaMenu > 5) {
      console.log(`[Error] Menu nomor ${angkaMenu} tidak tersedia! Silakan pilih antara 0 sampai 5.\n`);
      continue;
    }

    return String(angkaMenu);
  }
}

// Fungsi utama untuk menjalankan siklus Menu Utama secara berulang
async function jalankanMenuUtama(): Promise<void> {
  // Menggunakan variabel let karena nilai status berjalan akan berubah saat pengguna memilih keluar
  let sedangBerjalan: boolean = true;

  // Perulangan while utama untuk menjaga menu tetap berjalan sampai pengguna memilih keluar
  while (sedangBerjalan) {
    tampilkanMenuUtama();
    const pilihanMenu: string = await mintaPilihanMenuValid();

    // Seleksi kondisi switch untuk mengarahkan pilihan menu pengguna yang sudah tervalidasi
    switch (pilihanMenu) {
      case "1":
        await tambahGitar();
        await tanya("\nTekan Enter untuk kembali ke Menu Utama...");
        break;
      case "2":
        await menuReadGitar();
        break;
      case "3":
        await updateGitar();
        await tanya("\nTekan Enter untuk kembali ke Menu Utama...");
        break;
      case "4":
        await deleteGitar();
        await tanya("\nTekan Enter untuk kembali ke Menu Utama...");
        break;
      case "5":
        await menuSearchGitar();
        break;
      case "0": {
        // Menghitung rekapitulasi akhir menggunakan perulangan for biasa sebelum keluar
        let totalSemuaStok: number = 0;
        let totalSemuaHarga: number = 0;
        let totalNilaiAsetKotor: number = 0;

        for (let i: number = 0; i < daftarGitar.length; i++) {
          const itemGitar: Gitar | undefined = daftarGitar[i];
          if (itemGitar !== undefined) {
            totalSemuaStok += itemGitar.stok;
            totalSemuaHarga += itemGitar.harga;
            totalNilaiAsetKotor += hitungTotalNilaiStok(itemGitar.harga, itemGitar.stok);
          }
        }

        // Contoh penggunaan bermakna operator compound (-=, *=, /=) pada perhitungan finansial toko
        // 1. Menghitung estimasi nilai aset bersih setelah potongan promo grosir 10% (-=)
        let estimasiNilaiBersih: number = totalNilaiAsetKotor;
        const potonganPromoGrosir: number = totalNilaiAsetKotor * 0.1;
        estimasiNilaiBersih -= potonganPromoGrosir;

        // 2. Menghitung estimasi nilai jual setelah ditambah PPN 11% (*=)
        let estimasiNilaiSetelahPajak: number = estimasiNilaiBersih;
        estimasiNilaiSetelahPajak *= 1.11;

        // 3. Menghitung rata-rata harga satuan model gitar di katalog (/=)
        let rataRataHarga: number = totalSemuaHarga;
        if (daftarGitar.length > 0) {
          rataRataHarga /= daftarGitar.length;
        }

        // Menggunakan operator sisa bagi (%) untuk mengecek sisa pembagian stok per paket 10 unit
        const sisaPaketStok: number = totalSemuaStok % 10;

        console.log("\n====================================================");
        console.log("               RINGKASAN AKHIR SESI                 ");
        console.log("====================================================");
        console.log(`Total seluruh model gitar          : ${daftarGitar.length} jenis`);
        console.log(`Total stok di toko                 : ${totalSemuaStok} unit (Sisa bagi 10: ${sisaPaketStok} unit)`);
        console.log(`Rata-rata harga katalog saat ini   : Rp${Math.round(rataRataHarga).toLocaleString("id-ID")}`);
        console.log(`Total nilai aset kotor             : Rp${Math.round(totalNilaiAsetKotor).toLocaleString("id-ID")}`);
        console.log(`Estimasi setelah diskon grosir 10% : Rp${Math.round(estimasiNilaiBersih).toLocaleString("id-ID")}`);
        console.log(`Estimasi nilai + PPN 11%           : Rp${Math.round(estimasiNilaiSetelahPajak).toLocaleString("id-ID")}`);
        console.log("Terima kasih telah menggunakan sistem Toko Gitar!");
        sedangBerjalan = false;
        rl.close();
        break;
      }
      default:
        console.log("[Error] Pilihan menu tidak dikenali! Silakan coba lagi.");
        break;
    }
  }
}

// Memanggil fungsi menu utama untuk memulai program
jalankanMenuUtama();