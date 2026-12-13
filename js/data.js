// naikkan angka ini tiap data produk diubah
var VERSI_DATA = '2';

// Helper fallback untuk membuat ilustrasi SVG produk jika koneksi gambar gagal
function buatGambarProduk(label, tipe) {
    var ikon = '';
    if (tipe === 'botol') {
        ikon =
            "<rect x='172' y='110' width='56' height='155' rx='14' fill='#c24800'/><rect x='186' y='80' width='28' height='32' rx='6' fill='#fdba74'/><rect x='180' y='150' width='40' height='68' rx='6' fill='#ffffff'/>";
    } else if (tipe === 'jar') {
        ikon =
            "<rect x='145' y='155' width='110' height='95' rx='18' fill='#c24800'/><rect x='152' y='130' width='96' height='28' rx='8' fill='#fdba74'/><rect x='164' y='178' width='72' height='46' rx='6' fill='#ffffff'/>";
    } else if (tipe === 'lipstik') {
        ikon =
            "<rect x='176' y='165' width='48' height='100' rx='8' fill='#c24800'/><rect x='182' y='135' width='36' height='32' fill='#fdba74'/><path d='M186 135 L186 92 Q200 76 214 98 L214 135 Z' fill='#ea580c'/>";
    } else {
        ikon =
            "<rect x='164' y='115' width='72' height='148' rx='18' fill='#c24800'/><rect x='182' y='88' width='36' height='30' rx='8' fill='#fdba74'/><circle cx='200' cy='182' r='22' fill='#ffffff'/>";
    }

    var svg =
        "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'>" +
        "<rect width='400' height='400' fill='#fff7f0'/>" +
        "<circle cx='200' cy='185' r='115' fill='#fed4ad' opacity='0.65'/>" +
        ikon +
        "<text x='200' y='330' font-family='Poppins, sans-serif' font-size='22' font-weight='600' fill='#9f3a00' text-anchor='middle'>" +
        label +
        '</text>' +
        '</svg>';

    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

// Foto landscape Pinterest khusus kartu sorotan kategori di hero beranda (rasio lebar agar tidak terpotong)
var fotoSorotanHero = {
    Skincare:
        'https://i.pinimg.com/736x/66/ac/5d/66ac5d1bb273440b75c9f2a3ff6b7cf3.jpg',
    Makeup: 'https://i.pinimg.com/736x/ad/bd/fa/adbdfaf51619f8322c00bd810bbdc900.jpg',
    'Body Care':
        'https://i.pinimg.com/736x/ce/0f/e5/ce0fe57d718436beb03a90b44bae21fe.jpg',
    'Hair Care':
        'https://i.pinimg.com/736x/c1/02/56/c1025656d42f7219445d55b9fda80776.jpg'
};

// Data awal 12 produk kosmetik (3 per kategori) dengan link foto Pinterest
var dataProdukAwal = [
    {
        id: 1,
        nama: 'Serum Vitamin C',
        kategori: 'Skincare',
        harga: 85000,
        stok: 20,
        gambar: 'https://i.pinimg.com/736x/ee/da/57/eeda576facf9a1f43a9dcc85ad086cb0.jpg',
        deskripsi:
            'Membantu mencerahkan kulit kusam dan menjaga kelembapan harian.'
    },
    {
        id: 2,
        nama: 'Pelembap Ceramide',
        kategori: 'Skincare',
        harga: 115000,
        stok: 15,
        gambar: 'https://i.pinimg.com/736x/bf/49/17/bf491712022481d606d422aa372b61c9.jpg',
        deskripsi:
            'Krim ringan untuk memperkuat skin barrier dan menghaluskan wajah.'
    },
    {
        id: 3,
        nama: 'Sunscreen SPF 50',
        kategori: 'Skincare',
        harga: 75000,
        stok: 18,
        gambar: 'https://i.pinimg.com/736x/13/31/e7/1331e716b0fc3c0a6a0c723ed4aee40b.jpg',
        deskripsi: 'Perlindungan ringan dari sinar UVA/UVB tanpa rasa lengket.'
    },
    {
        id: 4,
        nama: 'Lipstik Velvet Matte',
        kategori: 'Makeup',
        harga: 68000,
        stok: 22,
        gambar: 'https://i.pinimg.com/736x/31/84/a4/3184a4e04bf948293bae3232249ea19c.jpg',
        deskripsi:
            'Warna lembut tahan lama dengan hasil akhir matte yang nyaman.'
    },
    {
        id: 5,
        nama: 'Cushion Glow Natural',
        kategori: 'Makeup',
        harga: 165000,
        stok: 12,
        gambar: 'https://i.pinimg.com/736x/40/63/c5/4063c5fc41b3bf5dce53f94b347ffb1e.jpg',
        deskripsi:
            'Coverage merata dengan hasil kilau sehat alami sepanjang hari.'
    },
    {
        id: 6,
        nama: 'Maskara Waterproof',
        kategori: 'Makeup',
        harga: 79000,
        stok: 16,
        gambar: 'https://i.pinimg.com/736x/93/d8/e3/93d8e3eda8857835120182a32e4543ff.jpg',
        deskripsi: 'Melentikkan dan menebalkan bulu mata tanpa mudah luntur.'
    },
    {
        id: 7,
        nama: 'Lotion Pencerah Mawar',
        kategori: 'Body Care',
        harga: 55000,
        stok: 25,
        gambar: 'https://i.pinimg.com/736x/2b/54/d3/2b54d3da835706f8024157371fa10df7.jpg',
        deskripsi:
            'Body lotion ekstrak mawar untuk kulit terasa lembut dan harum.'
    },
    {
        id: 8,
        nama: 'Lulur Gula Vanila',
        kategori: 'Body Care',
        harga: 48000,
        stok: 14,
        gambar: 'https://i.pinimg.com/736x/90/22/8c/90228ccde539786a1db872bc638ffbc7.jpg',
        deskripsi:
            'Scrub lembut untuk mengangkat sel kulit mati dengan aroma vanila.'
    },
    {
        id: 9,
        nama: 'Krim Tangan Shea',
        kategori: 'Body Care',
        harga: 32000,
        stok: 20,
        gambar: 'https://i.pinimg.com/736x/70/47/a7/7047a7d3c7dde84dfd75f97610d7c018.jpg',
        deskripsi:
            'Melembapkan tangan kering seketika tanpa meninggalkan rasa berminyak.'
    },
    {
        id: 10,
        nama: 'Minyak Rambut Argan',
        kategori: 'Hair Care',
        harga: 95000,
        stok: 10,
        gambar: 'https://i.pinimg.com/736x/e4/64/3d/e4643de4c34b4cf5fe824240715323df.jpg',
        deskripsi:
            'Menutrisi ujung rambut kering agar tampak berkilau dan mudah diatur.'
    },
    {
        id: 11,
        nama: 'Sampo Keratin Halus',
        kategori: 'Hair Care',
        harga: 64000,
        stok: 18,
        gambar: 'https://i.pinimg.com/736x/83/2d/d8/832dd8818abd2f247c6b58be6084da86.jpg',
        deskripsi:
            'Membersihkan kulit kepala sekaligus membantu mengurangi rambut kusut.'
    },
    {
        id: 12,
        nama: 'Hair Mist Bunga Sakura',
        kategori: 'Hair Care',
        harga: 45000,
        stok: 15,
        gambar: 'https://i.pinimg.com/736x/1a/72/72/1a7272f9021b19a4219debddcd9e7172.jpg',
        deskripsi:
            'Parfum rambut segar dengan wangi sakura yang lembut dan tahan lama.'
    }
];
