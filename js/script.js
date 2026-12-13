// Inisialisasi data produk ke LocalStorage saat pertama kali dibuka
function inisialisasiProduk() {
    // versi beda, pakai data awal lagi
    if (localStorage.getItem('versiData') !== VERSI_DATA) {
        localStorage.setItem('produk', JSON.stringify(dataProdukAwal));
        localStorage.setItem('versiData', VERSI_DATA);
        return;
    }

    var tersimpan = localStorage.getItem('produk');
    if (tersimpan === null) {
        localStorage.setItem('produk', JSON.stringify(dataProdukAwal));
        return;
    }

    try {
        var daftar = JSON.parse(tersimpan);
        var adaPerubahan = false;
        if (Array.isArray(daftar)) {
            daftar.forEach(function (item) {
                if (
                    item.gambar &&
                    item.gambar.indexOf('data:image/svg+xml') === 0
                ) {
                    var bawaan = cariProdukById(dataProdukAwal, item.id);
                    if (bawaan && bawaan.gambar) {
                        item.gambar = bawaan.gambar;
                        adaPerubahan = true;
                    }
                }
            });
            if (adaPerubahan) {
                localStorage.setItem('produk', JSON.stringify(daftar));
            }
        }
    } catch (e) {
        localStorage.setItem('produk', JSON.stringify(dataProdukAwal));
    }
}

// Ambil daftar produk dari LocalStorage
function ambilProduk() {
    inisialisasiProduk();
    var data = localStorage.getItem('produk');
    return data ? JSON.parse(data) : [];
}

// Simpan daftar produk ke LocalStorage
function simpanProduk(daftarProduk) {
    localStorage.setItem('produk', JSON.stringify(daftarProduk));
}

// Ambil data keranjang dari LocalStorage
function ambilKeranjang() {
    var data = localStorage.getItem('keranjang');
    return data ? JSON.parse(data) : [];
}

// Simpan data keranjang ke LocalStorage
function simpanKeranjang(keranjang) {
    localStorage.setItem('keranjang', JSON.stringify(keranjang));
}

// Ambil riwayat pesanan dari LocalStorage
function ambilPesanan() {
    var data = localStorage.getItem('pesanan');
    return data ? JSON.parse(data) : [];
}

// Simpan riwayat pesanan ke LocalStorage
function simpanPesanan(daftarPesanan) {
    localStorage.setItem('pesanan', JSON.stringify(daftarPesanan));
}

// Format angka ke format Rupiah (contoh: Rp 85.000)
function formatRupiah(angka) {
    return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

// Hitung subtotal, diskon 10% (>= Rp 200.000), dan total akhir
function hitungTotal(keranjang, daftarProduk) {
    var subtotal = 0;

    keranjang.forEach(function (item) {
        var produk = cariProdukById(daftarProduk, item.id);
        if (produk) {
            subtotal += produk.harga * item.qty;
        }
    });

    var diskon = 0;
    if (subtotal >= 200000) {
        diskon = Math.round(subtotal * 0.1);
    }

    var total = subtotal - diskon;
    return {
        subtotal: subtotal,
        diskon: diskon,
        total: total
    };
}

// Cari produk berdasarkan ID
function cariProdukById(daftarProduk, id) {
    for (var i = 0; i < daftarProduk.length; i++) {
        if (daftarProduk[i].id === id) {
            return daftarProduk[i];
        }
    }
    return null;
}

// Timer untuk menyembunyikan toast otomatis
var timerToast = null;

// Notifikasi toast menggunakan jQuery fadeIn/fadeOut
function tampilkanNotifikasi(pesan, tipe) {
    var $toast = $('#toast');
    if ($toast.length === 0) {
        return;
    }

    $toast.removeClass('toast-error toast-sukses');
    if (tipe === 'error') {
        $toast.addClass('toast-error');
    } else {
        $toast.addClass('toast-sukses');
    }

    $toast.text(pesan).stop(true, true).fadeIn(200);

    if (timerToast) {
        clearTimeout(timerToast);
    }

    timerToast = setTimeout(function () {
        $toast.fadeOut(300);
    }, 2500);
}

// Perbarui angka badge keranjang di navbar
function perbaruiBadgeKeranjang() {
    var badge = document.getElementById('cart-badge');
    if (!badge) {
        return;
    }

    var keranjang = ambilKeranjang();
    var totalItem = 0;
    keranjang.forEach(function (item) {
        totalItem += item.qty;
    });

    badge.textContent = totalItem;
}

// Gambar cadangan jika URL gambar gagal dimuat
function ambilGambarCadangan(nama) {
    if (typeof buatGambarProduk === 'function') {
        return buatGambarProduk(nama || 'Glowista', 'botol');
    }
    return '';
}

// Tambah produk ke keranjang dan validasi batas stok
function tambahKeKeranjang(idProduk) {
    var daftarProduk = ambilProduk();
    var produk = cariProdukById(daftarProduk, idProduk);

    if (!produk) {
        tampilkanNotifikasi('Produk tidak ditemukan', 'error');
        return;
    }

    if (produk.stok <= 0) {
        tampilkanNotifikasi('Stok produk habis', 'error');
        return;
    }

    var keranjang = ambilKeranjang();
    var itemKeranjang = null;

    for (var i = 0; i < keranjang.length; i++) {
        if (keranjang[i].id === idProduk) {
            itemKeranjang = keranjang[i];
            break;
        }
    }

    var jumlahBaru = itemKeranjang ? itemKeranjang.qty + 1 : 1;

    if (jumlahBaru > produk.stok) {
        tampilkanNotifikasi('Stok tidak cukup', 'error');
        return;
    }

    if (itemKeranjang) {
        itemKeranjang.qty = jumlahBaru;
    } else {
        keranjang.push({ id: idProduk, qty: 1 });
    }

    simpanKeranjang(keranjang);
    perbaruiBadgeKeranjang();
    tampilkanNotifikasi(produk.nama + ' ditambahkan ke keranjang', 'sukses');
}

// Buat elemen kartu produk secara dinamis lewat DOM
function buatKartuProduk(produk) {
    var article = document.createElement('article');
    article.className = 'product-card';

    var imageWrap = document.createElement('div');
    imageWrap.className = 'product-image-wrap';

    var img = document.createElement('img');
    img.src = produk.gambar;
    img.alt = produk.nama;
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', function () {
        var cadangan = ambilGambarCadangan(produk.nama);
        if (cadangan && img.src !== cadangan) {
            img.src = cadangan;
        }
    });
    imageWrap.appendChild(img);

    var body = document.createElement('div');
    body.className = 'product-body';

    var meta = document.createElement('div');
    meta.className = 'product-meta';

    var kategori = document.createElement('span');
    kategori.className = 'product-category';
    kategori.textContent = produk.kategori;

    var stok = document.createElement('span');
    if (produk.stok > 0) {
        stok.className = 'product-stock';
        stok.textContent = 'Sisa ' + produk.stok;
    } else {
        stok.className = 'product-stock habis';
        stok.textContent = 'Stok Habis';
    }

    meta.appendChild(kategori);
    meta.appendChild(stok);

    var judul = document.createElement('h3');
    judul.className = 'product-title';
    judul.textContent = produk.nama;

    var deskripsi = document.createElement('p');
    deskripsi.className = 'product-desc';
    deskripsi.textContent =
        produk.deskripsi ||
        'Perawatan kecantikan lembut untuk penggunaan harian.';

    var footer = document.createElement('div');
    footer.className = 'product-footer';

    var harga = document.createElement('div');
    harga.className = 'product-price';
    harga.textContent = formatRupiah(produk.harga);

    var tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'btn btn-primary';

    if (produk.stok <= 0) {
        tombol.textContent = 'Habis';
        tombol.disabled = true;
    } else {
        tombol.textContent = 'Tambah ke Keranjang';
        tombol.addEventListener('click', function () {
            tambahKeKeranjang(produk.id);
        });
    }

    footer.appendChild(harga);
    footer.appendChild(tombol);

    body.appendChild(meta);
    body.appendChild(judul);
    body.appendChild(deskripsi);
    body.appendChild(footer);

    article.appendChild(imageWrap);
    article.appendChild(body);

    return article;
}

// Render 4 produk unggulan dan pratinjau hero di beranda
function tampilkanProdukUnggulan() {
    var container = document.getElementById('featured-products');
    if (!container) {
        return;
    }

    var daftarProduk = ambilProduk();
    var unggulan = daftarProduk.slice(0, 4);
    container.innerHTML = '';

    unggulan.forEach(function (produk) {
        container.appendChild(buatKartuProduk(produk));
    });

    var heroVisual = document.getElementById('hero-visual');
    if (heroVisual) {
        heroVisual.innerHTML = '';
        var kategoriSorotan = ['Skincare', 'Makeup', 'Body Care', 'Hair Care'];
        var sorotan = [];

        kategoriSorotan.forEach(function (kat) {
            for (var i = 0; i < daftarProduk.length; i++) {
                if (daftarProduk[i].kategori === kat) {
                    sorotan.push(daftarProduk[i]);
                    break;
                }
            }
        });

        sorotan.forEach(function (produk) {
            var mini = document.createElement('div');
            mini.className = 'hero-mini-card';

            var img = document.createElement('img');
            var srcHero =
                typeof fotoSorotanHero !== 'undefined' &&
                fotoSorotanHero[produk.kategori]
                    ? fotoSorotanHero[produk.kategori]
                    : produk.gambar;
            img.src = srcHero;
            img.alt = 'Koleksi ' + produk.kategori;
            img.referrerPolicy = 'no-referrer';
            img.addEventListener('error', function () {
                var cadangan = ambilGambarCadangan(produk.kategori);
                if (cadangan && img.src !== cadangan) {
                    img.src = cadangan;
                }
            });

            var label = document.createElement('span');
            label.textContent = produk.kategori;

            mini.appendChild(img);
            mini.appendChild(label);
            heroVisual.appendChild(mini);
        });
    }
}

// Status filter katalog di halaman produk.html
var kategoriAktif = 'Semua';
var kataKunciCari = '';
var urutanHarga = 'default';

// Render katalog produk sesuai search, kategori, dan sort harga
function tampilkanProduk() {
    var catalogContainer = document.getElementById('product-catalog');
    if (!catalogContainer) {
        return;
    }

    var semuaProduk = ambilProduk();
    var hasilFilter = [];

    semuaProduk.forEach(function (produk) {
        var cocokKategori =
            kategoriAktif === 'Semua' || produk.kategori === kategoriAktif;
        var cocokCari =
            produk.nama.toLowerCase().indexOf(kataKunciCari.toLowerCase()) !==
            -1;

        if (cocokKategori && cocokCari) {
            hasilFilter.push(produk);
        }
    });

    if (urutanHarga === 'termurah') {
        hasilFilter.sort(function (a, b) {
            return a.harga - b.harga;
        });
    } else if (urutanHarga === 'termahal') {
        hasilFilter.sort(function (a, b) {
            return b.harga - a.harga;
        });
    }

    catalogContainer.innerHTML = '';

    if (hasilFilter.length === 0) {
        var kosong = document.createElement('div');
        kosong.className = 'empty-state';
        kosong.style.gridColumn = '1 / -1';
        kosong.innerHTML =
            '<p>Produk tidak ditemukan. Coba ubah kata kunci atau pilih kategori lain.</p>';
        catalogContainer.appendChild(kosong);
        return;
    }

    hasilFilter.forEach(function (produk) {
        catalogContainer.appendChild(buatKartuProduk(produk));
    });

    if (animasiSiap && typeof animasiKartuDalam === 'function') {
        animasiKartuDalam(catalogContainer, '.product-card', false);
    }
    if (animasiSiap && typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
    }
}

// Pasang event filter, search, dan sort di halaman produk.html
function siapkanHalamanProduk() {
    var catalogContainer = document.getElementById('product-catalog');
    if (!catalogContainer) {
        return;
    }

    var searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            kataKunciCari = searchInput.value.trim();
            tampilkanProduk();
        });
    }

    var tombolKategori = document.querySelectorAll('.filter-btn');
    tombolKategori.forEach(function (btn) {
        btn.addEventListener('click', function () {
            tombolKategori.forEach(function (item) {
                item.classList.remove('active');
            });
            btn.classList.add('active');
            kategoriAktif = btn.getAttribute('data-category') || 'Semua';
            tampilkanProduk();
        });
    });

    var sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', function () {
            urutanHarga = sortSelect.value;
            tampilkanProduk();
        });
    }

    tampilkanProduk();
}

// Ubah jumlah item di keranjang (+ / -)
function ubahJumlahKeranjang(idProduk, perubahan) {
    var daftarProduk = ambilProduk();
    var produk = cariProdukById(daftarProduk, idProduk);
    var keranjang = ambilKeranjang();

    for (var i = 0; i < keranjang.length; i++) {
        if (keranjang[i].id === idProduk) {
            var jumlahBaru = keranjang[i].qty + perubahan;

            if (jumlahBaru <= 0) {
                keranjang.splice(i, 1);
                simpanKeranjang(keranjang);
                tampilkanNotifikasi('Item dihapus dari keranjang', 'sukses');
            } else if (produk && jumlahBaru > produk.stok) {
                tampilkanNotifikasi('Stok tidak cukup', 'error');
                return;
            } else {
                keranjang[i].qty = jumlahBaru;
                simpanKeranjang(keranjang);
            }
            break;
        }
    }

    perbaruiBadgeKeranjang();
    tampilkanKeranjang();
}

// Hapus satu item dari keranjang
function hapusItemKeranjang(idProduk) {
    var keranjang = ambilKeranjang();
    var keranjangBaru = [];

    keranjang.forEach(function (item) {
        if (item.id !== idProduk) {
            keranjangBaru.push(item);
        }
    });

    simpanKeranjang(keranjangBaru);
    perbaruiBadgeKeranjang();
    tampilkanKeranjang();
    tampilkanNotifikasi('Item dihapus dari keranjang', 'sukses');
}

// Render daftar item keranjang dan ringkasan harga
function tampilkanKeranjang() {
    var container = document.getElementById('cart-items-container');
    if (!container) {
        return;
    }

    var keranjang = ambilKeranjang();
    var daftarProduk = ambilProduk();

    // Bersihkan item jika produknya sudah dihapus oleh admin
    var keranjangValid = [];
    keranjang.forEach(function (item) {
        var produk = cariProdukById(daftarProduk, item.id);
        if (produk && produk.stok > 0) {
            if (item.qty > produk.stok) {
                item.qty = produk.stok;
            }
            keranjangValid.push(item);
        }
    });

    if (keranjangValid.length !== keranjang.length) {
        simpanKeranjang(keranjangValid);
        perbaruiBadgeKeranjang();
    }

    container.innerHTML = '';

    if (keranjangValid.length === 0) {
        var kosong = document.createElement('div');
        kosong.className = 'empty-state';
        kosong.innerHTML =
            '<p>Keranjang belanjamu masih kosong.</p>' +
            "<a href='produk.html' class='btn btn-primary'>Lihat Katalog Produk</a>";
        container.appendChild(kosong);
    } else {
        var list = document.createElement('div');
        list.className = 'cart-list';

        keranjangValid.forEach(function (item) {
            var produk = cariProdukById(daftarProduk, item.id);
            if (!produk) {
                return;
            }

            var row = document.createElement('article');
            row.className = 'cart-item';

            var img = document.createElement('img');
            img.className = 'cart-item-img';
            img.src = produk.gambar;
            img.alt = produk.nama;
            img.referrerPolicy = 'no-referrer';

            var info = document.createElement('div');
            info.className = 'cart-item-info';

            var nama = document.createElement('h3');
            nama.textContent = produk.nama;

            var harga = document.createElement('div');
            harga.className = 'cart-item-price';
            harga.textContent = formatRupiah(produk.harga);

            var stokInfo = document.createElement('div');
            stokInfo.className = 'cart-item-stock';
            stokInfo.textContent = 'Sisa stok: ' + produk.stok;

            info.appendChild(nama);
            info.appendChild(harga);
            info.appendChild(stokInfo);

            var actions = document.createElement('div');
            actions.className = 'cart-item-actions';

            var qtyControl = document.createElement('div');
            qtyControl.className = 'qty-control';

            var btnKurang = document.createElement('button');
            btnKurang.type = 'button';
            btnKurang.className = 'qty-btn';
            btnKurang.setAttribute(
                'aria-label',
                'Kurangi jumlah ' + produk.nama
            );
            btnKurang.textContent = '−';
            btnKurang.addEventListener('click', function () {
                ubahJumlahKeranjang(produk.id, -1);
            });

            var qtyVal = document.createElement('span');
            qtyVal.className = 'qty-value';
            qtyVal.textContent = item.qty;

            var btnTambah = document.createElement('button');
            btnTambah.type = 'button';
            btnTambah.className = 'qty-btn';
            btnTambah.setAttribute(
                'aria-label',
                'Tambah jumlah ' + produk.nama
            );
            btnTambah.textContent = '+';
            btnTambah.addEventListener('click', function () {
                ubahJumlahKeranjang(produk.id, 1);
            });

            qtyControl.appendChild(btnKurang);
            qtyControl.appendChild(qtyVal);
            qtyControl.appendChild(btnTambah);

            var subtotalItem = document.createElement('div');
            subtotalItem.className = 'cart-item-subtotal';
            subtotalItem.textContent = formatRupiah(produk.harga * item.qty);

            var btnHapus = document.createElement('button');
            btnHapus.type = 'button';
            btnHapus.className = 'btn btn-danger btn-sm';
            btnHapus.setAttribute('aria-label', 'Hapus ' + produk.nama);
            btnHapus.textContent = 'Hapus';
            btnHapus.addEventListener('click', function () {
                hapusItemKeranjang(produk.id);
            });

            actions.appendChild(qtyControl);
            actions.appendChild(subtotalItem);
            actions.appendChild(btnHapus);

            row.appendChild(img);
            row.appendChild(info);
            row.appendChild(actions);
            list.appendChild(row);
        });

        container.appendChild(list);
    }

    perbaruiRingkasanKeranjang(keranjangValid, daftarProduk);
}

// Perbarui ringkasan subtotal, diskon, dan total
function perbaruiRingkasanKeranjang(keranjang, daftarProduk) {
    var hasil = hitungTotal(keranjang, daftarProduk);
    var elSubtotal = document.getElementById('summary-subtotal');
    var elDiskon = document.getElementById('summary-discount');
    var elTotal = document.getElementById('summary-total');

    if (elSubtotal) {
        elSubtotal.textContent = formatRupiah(hasil.subtotal);
    }
    if (elDiskon) {
        elDiskon.textContent =
            hasil.diskon > 0 ? '- ' + formatRupiah(hasil.diskon) : 'Rp 0';
    }
    if (elTotal) {
        elTotal.textContent = formatRupiah(hasil.total);
    }
}

// Tampilkan pesan error pada input form
function setErrorField(inputId, errorId, pesan) {
    var input = document.getElementById(inputId);
    var errorEl = document.getElementById(errorId);

    if (errorEl) {
        errorEl.textContent = pesan;
    }
    if (input) {
        if (pesan) {
            input.classList.add('input-error');
        } else {
            input.classList.remove('input-error');
        }
    }
}

// Validasi data form checkout dan kembalikan status valid + pesan error
function validasiForm(data, keranjang) {
    var errors = {
        keranjang: '',
        nama: '',
        noHp: '',
        alamat: '',
        metode: ''
    };
    var valid = true;

    if (!keranjang || keranjang.length === 0) {
        errors.keranjang =
            'Keranjang masih kosong. Tambahkan produk sebelum checkout.';
        valid = false;
    }

    if (!data.nama || data.nama.trim().length < 3) {
        errors.nama = 'Nama lengkap wajib diisi minimal 3 karakter.';
        valid = false;
    }

    var polaHp = /^08[0-9]{8,11}$/;
    if (!data.noHp || !polaHp.test(data.noHp.trim())) {
        errors.noHp = 'Nomor HP wajib angka 10-13 digit dan diawali 08.';
        valid = false;
    }

    if (!data.alamat || data.alamat.trim().length < 10) {
        errors.alamat = 'Alamat pengiriman wajib diisi minimal 10 karakter.';
        valid = false;
    }

    if (!data.metode) {
        errors.metode = 'Silakan pilih metode pembayaran.';
        valid = false;
    }

    return {
        valid: valid,
        errors: errors
    };
}

// Format tanggal pesanan yang mudah dibaca
function formatTanggalSekarang() {
    var d = new Date();
    var tgl = String(d.getDate()).padStart(2, '0');
    var bln = String(d.getMonth() + 1).padStart(2, '0');
    var thn = d.getFullYear();
    var jam = String(d.getHours()).padStart(2, '0');
    var mnt = String(d.getMinutes()).padStart(2, '0');
    return tgl + '/' + bln + '/' + thn + ' ' + jam + ':' + mnt;
}

// Proses checkout saat form dikirim
function prosesCheckout(event) {
    event.preventDefault();

    var inputNama = document.getElementById('checkout-nama');
    var inputHp = document.getElementById('checkout-hp');
    var inputAlamat = document.getElementById('checkout-alamat');
    var inputMetode = document.getElementById('checkout-metode');
    var boxSukses = document.getElementById('checkout-success');

    if (boxSukses) {
        boxSukses.hidden = true;
    }

    var dataForm = {
        nama: inputNama ? inputNama.value : '',
        noHp: inputHp ? inputHp.value : '',
        alamat: inputAlamat ? inputAlamat.value : '',
        metode: inputMetode ? inputMetode.value : ''
    };

    var keranjang = ambilKeranjang();
    var hasilValidasi = validasiForm(dataForm, keranjang);

    setErrorField('', 'error-keranjang', hasilValidasi.errors.keranjang);
    setErrorField('checkout-nama', 'error-nama', hasilValidasi.errors.nama);
    setErrorField('checkout-hp', 'error-hp', hasilValidasi.errors.noHp);
    setErrorField(
        'checkout-alamat',
        'error-alamat',
        hasilValidasi.errors.alamat
    );
    setErrorField(
        'checkout-metode',
        'error-metode',
        hasilValidasi.errors.metode
    );

    if (!hasilValidasi.valid) {
        if (hasilValidasi.errors.keranjang) {
            tampilkanNotifikasi('Keranjang tidak boleh kosong', 'error');
        }
        return;
    }

    var daftarProduk = ambilProduk();

    // Pastikan stok masih mencukupi sebelum mengurangi stok
    for (var i = 0; i < keranjang.length; i++) {
        var produk = cariProdukById(daftarProduk, keranjang[i].id);
        if (!produk || keranjang[i].qty > produk.stok) {
            tampilkanNotifikasi('Stok tidak cukup', 'error');
            return;
        }
    }

    var itemPesanan = [];
    keranjang.forEach(function (item) {
        var produk = cariProdukById(daftarProduk, item.id);
        if (produk) {
            produk.stok = produk.stok - item.qty;
            itemPesanan.push({
                id: produk.id,
                nama: produk.nama,
                harga: produk.harga,
                qty: item.qty
            });
        }
    });

    simpanProduk(daftarProduk);

    var ringkasan = hitungTotal(keranjang, daftarProduk);
    // Hitung ulang subtotal berdasarkan itemPesanan agar akurat
    var subtotalPesanan = 0;
    itemPesanan.forEach(function (it) {
        subtotalPesanan += it.harga * it.qty;
    });
    var diskonPesanan =
        subtotalPesanan >= 200000 ? Math.round(subtotalPesanan * 0.1) : 0;
    var totalPesanan = subtotalPesanan - diskonPesanan;

    var daftarPesanan = ambilPesanan();
    var nomorUrut = String(daftarPesanan.length + 1).padStart(3, '0');
    var kodePesanan = 'ORD-' + nomorUrut;

    var pesananBaru = {
        kode: kodePesanan,
        tanggal: formatTanggalSekarang(),
        nama: dataForm.nama.trim(),
        noHp: dataForm.noHp.trim(),
        alamat: dataForm.alamat.trim(),
        metode: dataForm.metode,
        item: itemPesanan,
        subtotal: subtotalPesanan,
        diskon: diskonPesanan,
        total: totalPesanan
    };

    daftarPesanan.push(pesananBaru);
    simpanPesanan(daftarPesanan);
    simpanKeranjang([]);

    var form = document.getElementById('checkout-form');
    if (form) {
        form.reset();
    }

    if (boxSukses) {
        boxSukses.innerHTML =
            '<strong>Pesanan berhasil dibuat!</strong> Kode pesanan kamu: <strong>' +
            kodePesanan +
            '</strong>. Total pembayaran: <strong>' +
            formatRupiah(totalPesanan) +
            '</strong>.';
        boxSukses.hidden = false;
    }

    perbaruiBadgeKeranjang();
    tampilkanKeranjang();
    tampilkanRiwayatPesanan();
    tampilkanNotifikasi(
        'Pesanan ' + kodePesanan + ' berhasil disimpan',
        'sukses'
    );
}

// Render daftar riwayat pesanan dari LocalStorage "pesanan"
function renderDaftarPesanan(targetId) {
    var container = document.getElementById(targetId);
    if (!container) {
        return;
    }

    var daftarPesanan = ambilPesanan();
    container.innerHTML = '';

    if (daftarPesanan.length === 0) {
        var kosong = document.createElement('div');
        kosong.className = 'empty-state';
        kosong.innerHTML = '<p>Belum ada pesanan yang tercatat.</p>';
        container.appendChild(kosong);
        return;
    }

    var wrapper = document.createElement('div');
    wrapper.className = 'table-responsive';

    var table = document.createElement('table');
    table.className = 'data-table';

    var thead = document.createElement('thead');
    thead.innerHTML =
        '<tr>' +
        '<th>Kode</th>' +
        '<th>Tanggal</th>' +
        '<th>Pembeli</th>' +
        '<th>Metode</th>' +
        '<th>Item</th>' +
        '<th>Total</th>' +
        '</tr>';

    var tbody = document.createElement('tbody');

    // Tampilkan pesanan terbaru di paling atas
    for (var i = daftarPesanan.length - 1; i >= 0; i--) {
        var p = daftarPesanan[i];
        var tr = document.createElement('tr');

        var tdKode = document.createElement('td');
        tdKode.className = 'angka-tabular';
        tdKode.innerHTML = '<strong>' + p.kode + '</strong>';

        var tdTanggal = document.createElement('td');
        tdTanggal.className = 'angka-tabular';
        tdTanggal.textContent = p.tanggal;

        var tdNama = document.createElement('td');
        tdNama.textContent = p.nama;

        var tdMetode = document.createElement('td');
        tdMetode.textContent = p.metode;

        var tdItem = document.createElement('td');
        var ul = document.createElement('ul');
        ul.className = 'order-items-list';
        p.item.forEach(function (it) {
            var li = document.createElement('li');
            li.textContent = it.nama + ' (' + it.qty + 'x)';
            ul.appendChild(li);
        });
        tdItem.appendChild(ul);

        var tdTotal = document.createElement('td');
        tdTotal.className = 'angka-tabular';
        tdTotal.innerHTML = '<strong>' + formatRupiah(p.total) + '</strong>';

        tr.appendChild(tdKode);
        tr.appendChild(tdTanggal);
        tr.appendChild(tdNama);
        tr.appendChild(tdMetode);
        tr.appendChild(tdItem);
        tr.appendChild(tdTotal);
        tbody.appendChild(tr);
    }

    table.appendChild(thead);
    table.appendChild(tbody);
    wrapper.appendChild(table);
    container.appendChild(wrapper);
}

function tampilkanRiwayatPesanan() {
    renderDaftarPesanan('order-history-container');
}

function siapkanHalamanKeranjang() {
    var container = document.getElementById('cart-items-container');
    if (!container) {
        return;
    }

    tampilkanKeranjang();
    tampilkanRiwayatPesanan();

    var form = document.getElementById('checkout-form');
    if (form) {
        form.addEventListener('submit', prosesCheckout);
    }
}

// Render tabel kelola produk di halaman admin.html
function tampilkanTabelAdmin() {
    var tbody = document.getElementById('admin-product-table');
    if (!tbody) {
        return;
    }

    var daftarProduk = ambilProduk();
    tbody.innerHTML = '';

    if (daftarProduk.length === 0) {
        var trKosong = document.createElement('tr');
        trKosong.innerHTML = "<td colspan='5'>Belum ada data produk.</td>";
        tbody.appendChild(trKosong);
        return;
    }

    daftarProduk.forEach(function (produk) {
        var tr = document.createElement('tr');

        var tdNama = document.createElement('td');
        tdNama.textContent = produk.nama;

        var tdKategori = document.createElement('td');
        tdKategori.textContent = produk.kategori;

        var tdHarga = document.createElement('td');
        tdHarga.className = 'angka-tabular';
        tdHarga.textContent = formatRupiah(produk.harga);

        var tdStok = document.createElement('td');
        tdStok.className = 'angka-tabular';
        tdStok.textContent = produk.stok;

        var tdAksi = document.createElement('td');
        var grup = document.createElement('div');
        grup.className = 'stock-action-group';

        var errorBaris = document.createElement('span');
        errorBaris.className = 'error-msg';

        // Baris 1: Input jumlah + tombol Tambah Stok
        var rowTambah = document.createElement('div');
        rowTambah.className = 'stock-inline-row';

        var inputTambah = document.createElement('input');
        inputTambah.type = 'number';
        inputTambah.min = '1';
        inputTambah.step = '1';
        inputTambah.value = '1';
        inputTambah.className = 'stock-input';
        inputTambah.setAttribute(
            'aria-label',
            'Jumlah tambah stok ' + produk.nama
        );

        var btnTambah = document.createElement('button');
        btnTambah.type = 'button';
        btnTambah.className = 'btn btn-secondary btn-sm';
        btnTambah.textContent = 'Tambah Stok';
        btnTambah.addEventListener('click', function () {
            var nilai = Number(inputTambah.value);
            if (
                inputTambah.value.trim() === '' ||
                !Number.isInteger(nilai) ||
                nilai <= 0
            ) {
                errorBaris.textContent =
                    'Jumlah tambah stok harus angka bulat > 0.';
                inputTambah.classList.add('input-error');
                return;
            }
            errorBaris.textContent = '';
            inputTambah.classList.remove('input-error');

            var semua = ambilProduk();
            var target = cariProdukById(semua, produk.id);
            if (target) {
                target.stok += nilai;
                simpanProduk(semua);
                tampilkanTabelAdmin();
                tampilkanNotifikasi(
                    'Stok ' + target.nama + ' ditambah ' + nilai,
                    'sukses'
                );
            }
        });

        rowTambah.appendChild(inputTambah);
        rowTambah.appendChild(btnTambah);

        // Baris 2: Input set stok langsung + tombol Ubah + tombol Hapus
        var rowUbah = document.createElement('div');
        rowUbah.className = 'stock-inline-row';

        var inputUbah = document.createElement('input');
        inputUbah.type = 'number';
        inputUbah.min = '0';
        inputUbah.step = '1';
        inputUbah.value = produk.stok;
        inputUbah.className = 'stock-input';
        inputUbah.setAttribute(
            'aria-label',
            'Set stok langsung ' + produk.nama
        );

        var btnUbah = document.createElement('button');
        btnUbah.type = 'button';
        btnUbah.className = 'btn btn-outline btn-sm';
        btnUbah.textContent = 'Ubah';
        btnUbah.addEventListener('click', function () {
            var nilai = Number(inputUbah.value);
            if (
                inputUbah.value.trim() === '' ||
                !Number.isInteger(nilai) ||
                nilai < 0
            ) {
                errorBaris.textContent =
                    'Stok langsung harus angka bulat >= 0.';
                inputUbah.classList.add('input-error');
                return;
            }
            errorBaris.textContent = '';
            inputUbah.classList.remove('input-error');

            var semua = ambilProduk();
            var target = cariProdukById(semua, produk.id);
            if (target) {
                target.stok = nilai;
                simpanProduk(semua);
                tampilkanTabelAdmin();
                tampilkanNotifikasi(
                    'Stok ' + target.nama + ' diubah menjadi ' + nilai,
                    'sukses'
                );
            }
        });

        var btnHapus = document.createElement('button');
        btnHapus.type = 'button';
        btnHapus.className = 'btn btn-danger btn-sm';
        btnHapus.setAttribute('aria-label', 'Hapus produk ' + produk.nama);
        btnHapus.textContent = 'Hapus';
        btnHapus.addEventListener('click', function () {
            if (
                confirm('Yakin ingin menghapus produk "' + produk.nama + '"?')
            ) {
                var semua = ambilProduk();
                var sisa = [];
                semua.forEach(function (item) {
                    if (item.id !== produk.id) {
                        sisa.push(item);
                    }
                });
                simpanProduk(sisa);

                // Hapus juga produk tersebut dari keranjang jika ada
                var keranjang = ambilKeranjang();
                var keranjangBaru = [];
                keranjang.forEach(function (it) {
                    if (it.id !== produk.id) {
                        keranjangBaru.push(it);
                    }
                });
                simpanKeranjang(keranjangBaru);

                perbaruiBadgeKeranjang();
                tampilkanTabelAdmin();
                tampilkanNotifikasi(
                    'Produk ' + produk.nama + ' dihapus',
                    'sukses'
                );
            }
        });

        rowUbah.appendChild(inputUbah);
        rowUbah.appendChild(btnUbah);
        rowUbah.appendChild(btnHapus);

        grup.appendChild(rowTambah);
        grup.appendChild(rowUbah);
        grup.appendChild(errorBaris);
        tdAksi.appendChild(grup);

        tr.appendChild(tdNama);
        tr.appendChild(tdKategori);
        tr.appendChild(tdHarga);
        tr.appendChild(tdStok);
        tr.appendChild(tdAksi);

        tbody.appendChild(tr);
    });
}

// Validasi dan simpan produk baru di halaman admin.html
function prosesTambahProdukAdmin(event) {
    event.preventDefault();

    var elNama = document.getElementById('admin-nama');
    var elKategori = document.getElementById('admin-kategori');
    var elHarga = document.getElementById('admin-harga');
    var elStok = document.getElementById('admin-stok');
    var elGambar = document.getElementById('admin-gambar');

    var nama = elNama ? elNama.value.trim() : '';
    var kategori = elKategori ? elKategori.value : '';
    var hargaStr = elHarga ? elHarga.value.trim() : '';
    var stokStr = elStok ? elStok.value.trim() : '';
    var gambar = elGambar ? elGambar.value.trim() : '';

    var valid = true;

    if (nama.length < 3) {
        setErrorField(
            'admin-nama',
            'error-admin-nama',
            'Nama produk wajib minimal 3 karakter.'
        );
        valid = false;
    } else {
        setErrorField('admin-nama', 'error-admin-nama', '');
    }

    if (!kategori) {
        setErrorField(
            'admin-kategori',
            'error-admin-kategori',
            'Kategori wajib dipilih.'
        );
        valid = false;
    } else {
        setErrorField('admin-kategori', 'error-admin-kategori', '');
    }

    var harga = Number(hargaStr);
    if (hargaStr === '' || isNaN(harga) || harga <= 0) {
        setErrorField(
            'admin-harga',
            'error-admin-harga',
            'Harga harus berupa angka lebih dari 0.'
        );
        valid = false;
    } else {
        setErrorField('admin-harga', 'error-admin-harga', '');
    }

    var stok = Number(stokStr);
    if (stokStr === '' || !Number.isInteger(stok) || stok < 0) {
        setErrorField(
            'admin-stok',
            'error-admin-stok',
            'Stok harus angka bulat minimal 0.'
        );
        valid = false;
    } else {
        setErrorField('admin-stok', 'error-admin-stok', '');
    }

    if (gambar === '') {
        setErrorField(
            'admin-gambar',
            'error-admin-gambar',
            'URL gambar wajib diisi.'
        );
        valid = false;
    } else {
        setErrorField('admin-gambar', 'error-admin-gambar', '');
    }

    if (!valid) {
        return;
    }

    var daftarProduk = ambilProduk();
    var maxId = 0;
    daftarProduk.forEach(function (p) {
        if (p.id > maxId) {
            maxId = p.id;
        }
    });

    var produkBaru = {
        id: maxId + 1,
        nama: nama,
        kategori: kategori,
        harga: Math.round(harga),
        stok: stok,
        gambar: gambar,
        deskripsi: 'Produk kosmetik terbaru dari koleksi Glowista.'
    };

    daftarProduk.push(produkBaru);
    simpanProduk(daftarProduk);

    var form = document.getElementById('admin-add-form');
    if (form) {
        form.reset();
    }

    tampilkanTabelAdmin();
    tampilkanNotifikasi(
        'Produk baru ' + nama + ' berhasil ditambahkan',
        'sukses'
    );
}

// Akun admin tetap (tanpa backend)
var ADMIN_USERNAME = 'admin';
var ADMIN_PASSWORD = 'admin123';

// Validasi login admin
function validasiLoginAdmin(username, password) {
    var errors = {
        username: '',
        password: '',
        auth: ''
    };
    var valid = true;

    if (!username || username.trim() === '') {
        errors.username = 'Username wajib diisi.';
        valid = false;
    }

    if (!password || password === '') {
        errors.password = 'Password wajib diisi.';
        valid = false;
    }

    if (
        valid &&
        (username.trim() !== ADMIN_USERNAME || password !== ADMIN_PASSWORD)
    ) {
        errors.auth = 'Username atau password salah.';
        valid = false;
    }

    return {
        valid: valid,
        errors: errors
    };
}

// Tampilkan form login atau isi halaman admin sesuai status sessionStorage
function perbaruiTampilanAdmin() {
    var loginSection = document.getElementById('admin-login-section');
    var panelSection = document.getElementById('admin-panel-section');
    if (!loginSection || !panelSection) {
        return;
    }

    var sudahLogin = sessionStorage.getItem('isAdmin') === 'true';

    if (sudahLogin) {
        loginSection.hidden = true;
        panelSection.hidden = false;
        tampilkanTabelAdmin();
        renderDaftarPesanan('admin-orders-container');
        if (typeof siapkanAnimasiJudul === 'function') {
            siapkanAnimasiJudul(panelSection);
        }
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
        }
    } else {
        loginSection.hidden = false;
        panelSection.hidden = true;
    }
}

// Proses submit form login admin
function prosesLoginAdmin(event) {
    event.preventDefault();

    var elUser = document.getElementById('login-username');
    var elPass = document.getElementById('login-password');

    var username = elUser ? elUser.value : '';
    var password = elPass ? elPass.value : '';

    var hasil = validasiLoginAdmin(username, password);

    setErrorField(
        'login-username',
        'error-login-username',
        hasil.errors.username
    );
    setErrorField(
        'login-password',
        'error-login-password',
        hasil.errors.password
    );
    setErrorField('', 'error-login-auth', hasil.errors.auth);

    if (!hasil.valid) {
        if (hasil.errors.auth) {
            tampilkanNotifikasi('Username atau password salah', 'error');
        }
        return;
    }

    sessionStorage.setItem('isAdmin', 'true');

    var formLogin = document.getElementById('admin-login-form');
    if (formLogin) {
        formLogin.reset();
    }

    perbaruiTampilanAdmin();
    tampilkanNotifikasi('Login admin berhasil', 'sukses');
}

function siapkanHalamanAdmin() {
    var loginSection = document.getElementById('admin-login-section');
    var tabel = document.getElementById('admin-product-table');
    if (!loginSection || !tabel) {
        return;
    }

    perbaruiTampilanAdmin();

    var formLogin = document.getElementById('admin-login-form');
    if (formLogin) {
        formLogin.addEventListener('submit', prosesLoginAdmin);
    }

    var btnLogout = document.getElementById('btn-logout-admin');
    if (btnLogout) {
        btnLogout.addEventListener('click', function () {
            sessionStorage.removeItem('isAdmin');
            window.location.href = 'index.html';
        });
    }

    var formAdmin = document.getElementById('admin-add-form');
    if (formAdmin) {
        formAdmin.addEventListener('submit', prosesTambahProdukAdmin);
    }
}

// Hamburger menu responsif menggunakan jQuery slideToggle
function siapkanNavigasiMobile() {
    var $toggle = $('#nav-toggle');
    var $menu = $('#nav-menu');

    if ($toggle.length === 0 || $menu.length === 0) {
        return;
    }

    $toggle.on('click', function () {
        $menu.slideToggle(200, function () {
            var terbuka = $menu.is(':visible');
            $toggle.attr('aria-expanded', terbuka ? 'true' : 'false');
        });
    });

    $(window).on('resize', function () {
        if (window.innerWidth > 768) {
            $menu.removeAttr('style');
            $toggle.attr('aria-expanded', 'false');
        }
    });
}

var animasiSiap = false;

// Cek preferensi pengurangan gerak dari sistem
function apakahKurangiGerak() {
    return (
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

// Pecah teks judul menjadi elemen kata per kata agar bisa dianimasikan GSAP
function pecahJudulPerKata(el) {
    if (!el || el.getAttribute('data-gsap-split') === 'true') {
        return el ? el.querySelectorAll('.gsap-word') : [];
    }

    var teksAsli = (el.textContent || '').trim();
    if (!teksAsli) {
        return [];
    }

    el.setAttribute('data-gsap-split', 'true');
    el.setAttribute('aria-label', teksAsli);
    el.textContent = '';

    var daftarKata = teksAsli.split(/\s+/);
    daftarKata.forEach(function (kata, idx) {
        var pembungkus = document.createElement('span');
        pembungkus.className = 'gsap-word-wrap';
        pembungkus.setAttribute('aria-hidden', 'true');

        var isiKata = document.createElement('span');
        isiKata.className = 'gsap-word';
        isiKata.textContent = kata;

        pembungkus.appendChild(isiKata);
        el.appendChild(pembungkus);

        if (idx < daftarKata.length - 1) {
            el.appendChild(document.createTextNode(' '));
        }
    });

    return el.querySelectorAll('.gsap-word');
}

// Toggle kelas .is-scrolled pada navbar liquid glass saat halaman di-scroll
var perbaruiNavbarScrollHandler = null;

function siapkanNavbarScroll() {
    var header = document.getElementById('site-header');
    if (!header) {
        return;
    }

    var sedangScroll = null;

    function perbaruiStatusNavbar(posisiY) {
        var y =
            typeof posisiY === 'number'
                ? posisiY
                : window.scrollY || window.pageYOffset || 0;
        var berikutScroll =
            sedangScroll === null ? y > 60 : sedangScroll ? y >= 24 : y > 60;

        if (berikutScroll === sedangScroll) {
            return;
        }

        sedangScroll = berikutScroll;
        header.classList.toggle('is-scrolled', berikutScroll);

        var $menu = $('#nav-menu');
        var $toggle = $('#nav-toggle');
        if ($menu.length > 0) {
            $menu.stop(true, true).removeAttr('style');
        }
        if ($toggle.length > 0) {
            $toggle.attr('aria-expanded', 'false');
        }
    }

    perbaruiNavbarScrollHandler = perbaruiStatusNavbar;
    perbaruiStatusNavbar(window.scrollY || window.pageYOffset || 0);

    window.addEventListener(
        'scroll',
        function () {
            perbaruiStatusNavbar(window.scrollY || window.pageYOffset || 0);
        },
        { passive: true }
    );
}

// Jalankan animasi GSAP + ScrollTrigger untuk judul-judul yang belum dianimasikan
function siapkanAnimasiJudul(rootEl) {
    if (
        apakahKurangiGerak() ||
        typeof gsap === 'undefined' ||
        typeof ScrollTrigger === 'undefined'
    ) {
        return;
    }

    var lingkup = rootEl || document;
    var selectorJudul =
        '.hero-title, .page-banner h1, .section-title, .cta-banner h2, .panel-title';
    var daftarJudul = lingkup.querySelectorAll(selectorJudul);

    daftarJudul.forEach(function (el) {
        // Lewati judul di dalam elemen yang masih tersembunyi (misal panel admin sebelum login)
        if (
            el.closest('[hidden]') ||
            el.getAttribute('data-gsap-animated') === 'true'
        ) {
            return;
        }

        var kataEls = pecahJudulPerKata(el);
        if (!kataEls || kataEls.length === 0) {
            return;
        }

        el.setAttribute('data-gsap-animated', 'true');
        var langsungDiAtas =
            el.classList.contains('hero-title') ||
            Boolean(el.closest('.page-banner')) ||
            Boolean(el.closest('#admin-panel-section'));

        gsap.fromTo(
            kataEls,
            { yPercent: 115, opacity: 0 },
            {
                yPercent: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.075,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: langsungDiAtas
                    ? undefined
                    : {
                          trigger: el,
                          start: 'top 94%',
                          once: true
                      }
            }
        );
    });
}

// Animasi masuk kartu secara bertahap dengan GSAP (clearProps agar hover CSS tetap mulus)
function animasiKartuDalam(container, selectorKartu, pakaiScrollTrigger) {
    if (
        !container ||
        apakahKurangiGerak() ||
        typeof gsap === 'undefined' ||
        typeof ScrollTrigger === 'undefined'
    ) {
        return;
    }

    var kartu = container.querySelectorAll(selectorKartu);
    if (!kartu || kartu.length === 0) {
        return;
    }

    gsap.killTweensOf(kartu);

    gsap.fromTo(
        kartu,
        { y: 24, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.07,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: pakaiScrollTrigger
                ? {
                      trigger: container,
                      start: 'top 92%',
                      once: true
                  }
                : undefined
        }
    );
}

// Inisialisasi Lenis smooth scroll dan sinkronkan dengan GSAP ScrollTrigger
function siapkanAnimasiDanScroll() {
    if (apakahKurangiGerak()) {
        return;
    }

    var adaGsap =
        typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
    if (adaGsap) {
        document.documentElement.classList.add('anim-gsap');
        gsap.registerPlugin(ScrollTrigger);
    }

    if (typeof Lenis !== 'undefined') {
        var lenis = new Lenis({
            duration: 1.1,
            easing: function (t) {
                return Math.min(1, 1.001 - Math.pow(2, -10 * t));
            },
            smoothWheel: true
        });
        window.glowistaLenis = lenis;

        lenis.on('scroll', function (e) {
            if (typeof perbaruiNavbarScrollHandler === 'function') {
                perbaruiNavbarScrollHandler(
                    typeof e.scroll === 'number' ? e.scroll : window.scrollY
                );
            }
            if (adaGsap) {
                ScrollTrigger.update();
            }
        });

        if (adaGsap) {
            gsap.ticker.add(function (time) {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        } else {
            function jalankanRaf(time) {
                lenis.raf(time);
                requestAnimationFrame(jalankanRaf);
            }
            requestAnimationFrame(jalankanRaf);
        }
    }

    if (adaGsap) {
        var navbarEl = document.querySelector('#site-header .navbar');
        if (navbarEl) {
            gsap.fromTo(
                navbarEl,
                { y: -14, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.55,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity'
                }
            );
        }

        siapkanAnimasiJudul(document);

        var heroVisual = document.getElementById('hero-visual');
        if (heroVisual) {
            animasiKartuDalam(heroVisual, '.hero-mini-card', false);
        }

        var featuresGrid = document.querySelector('.features-grid');
        if (featuresGrid) {
            animasiKartuDalam(featuresGrid, '.feature-card', true);
        }

        var featuredProducts = document.getElementById('featured-products');
        if (featuredProducts) {
            animasiKartuDalam(featuredProducts, '.product-card', true);
        }

        var productCatalog = document.getElementById('product-catalog');
        if (productCatalog) {
            animasiKartuDalam(productCatalog, '.product-card', false);
        }

        ScrollTrigger.refresh();
    }
    animasiSiap = true;
}

// Jalankan inisialisasi saat dokumen selesai dimuat
document.addEventListener('DOMContentLoaded', function () {
    inisialisasiProduk();
    perbaruiBadgeKeranjang();
    siapkanNavigasiMobile();
    siapkanNavbarScroll();

    tampilkanProdukUnggulan();
    siapkanHalamanProduk();
    siapkanHalamanKeranjang();
    siapkanHalamanAdmin();

    siapkanAnimasiDanScroll();
});
