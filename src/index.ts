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

  // Menampilkan daftar ID yang tersedia sebagai referensi pencarian
  const daftarIdTersedia: string[] = [];
  for (const item of daftarGitar) {
    daftarIdTersedia.push(item.id);
  }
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

  // Mencari data gitar menggunakan fungsi bantu cariGitarById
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
// BAGIAN 5: TAMPILAN MENU UTAMA & PENANGANAN INPUT MENU TIDAK VALID
// ============================================================================

// Fungsi untuk menampilkan tampilan antarmuka Menu Utama beserta ringkasan inventaris
function tampilkanMenuUtama(): void {
  // Menghitung jumlah model gitar yang statusnya tersedia (stok > 0)
  let jumlahModelTersedia: number = 0;
  for (const gitar of daftarGitar) {
    if (gitar.tersedia) {
      jumlahModelTersedia += 1;
    }
  }

  console.log("\n====================================================");
  console.log("           SISTEM MANAJEMEN TOKO GITAR              ");
  console.log("                    MENU UTAMA                      ");
  console.log("====================================================");
  console.log(` Info Katalog : ${daftarGitar.length} Model Gitar (${jumlahModelTersedia} Tersedia)`);
  console.log("----------------------------------------------------");
  console.log(" [1] Tambah Data Gitar (Create)");
  console.log(" [2] Lihat Data Gitar (Read: Semua & Detail ID)");
  console.log(" [0] Keluar dari Program");
  console.log("====================================================");
}

// Fungsi untuk memvalidasi input menu pengguna sebelum diproses
async function mintaPilihanMenuValid(): Promise<string> {
  while (true) {
    const inputMentah: string = (await tanya("Pilih menu [0-2]: ")).trim();

    // 1. Menangani input kosong
    if (inputMentah === "") {
      console.log("[Error] Pilihan menu tidak boleh kosong! Silakan masukkan angka 0, 1, atau 2.\n");
      continue;
    }

    // 2. Menangani input yang bukan angka atau bukan bilangan bulat
    const angkaMenu: number = Number(inputMentah);
    if (isNaN(angkaMenu) || !Number.isInteger(angkaMenu)) {
      console.log(`[Error] Input "${inputMentah}" tidak valid! Masukkan angka bulat (0, 1, atau 2).\n`);
      continue;
    }

    // 3. Menangani angka di luar rentang pilihan menu yang tersedia
    if (angkaMenu < 0 || angkaMenu > 2) {
      console.log(`[Error] Menu nomor ${angkaMenu} tidak tersedia! Silakan pilih antara 0 sampai 2.\n`);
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

        console.log("\n====================================================");
        console.log("               RINGKASAN AKHIR SESI                 ");
        console.log("====================================================");
        console.log(`Total seluruh model gitar       : ${daftarGitar.length} jenis`);
        console.log(`Total stok di toko              : ${stokBersih} unit (Sisa bagi 10: ${sisaBagiSepuluh})`);
        console.log(`Rata-rata harga katalog saat ini: Rp${Math.round(rataRataHarga).toLocaleString("id-ID")}`);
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