$(document).ready(function() {
    
    // =========================================================
    // 1. LOGIKA UNTUK INPUT NOMOR HP (+62 & HANYA ANGKA)
    // =========================================================
    
    // Blokir keyboard jika pengguna mencoba mengetik selain angka atau tanda plus (+)
    $("#nohp").on("keypress", function(e) {
        var charCode = (e.which) ? e.which : e.keyCode;
        // Kode 43 adalah tanda '+', 48-57 adalah angka 0-9
        if (charCode != 43 && charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false; 
        }
    });

    // Kunci awalan +62 agar tidak bisa dihapus dan bersihkan huruf dari copas
    $("#nohp").on("input", function() {
        var value = $(this).val();
        
        // Jika teks tidak diawali +62, paksa kembalikan ke +62
        if (!value.startsWith("+62")) {
            $(this).val("+62");
        }
        
        // Hapus karakter ilegal (selain angka dan +) jika user melakukan copy-paste teks acak
        $(this).val($(this).val().replace(/[^0-9+]/g, ''));
    });


    // =========================================================
    // 2. ATURAN VALIDASI FORM (JQUERY VALIDATE)
    // =========================================================
    $("#formMahasiswa").validate({
        rules: {
            nim: {
                required: true,
                digits: true,
                minlength: 8
            },
            nama: {
                required: true,
                minlength: 5
                
            },
            email: {
                required: true,
                email: true
            },
            nohp: {
                required: true,
                minlength: 11, // Dihitung minimal 11 karena termasuk komponen "+62"
                pattern: /^\+62[0-9]+$/
            },
            jk: {
                required: true
            },
            prodi: {
                required: true
            },
            alamat: {
                required: true,
                minlength: 10
            },
            foto: {
                // Foto hanya wajib diisi jika pas foto pada kartu hasil masih kosong
                required: function() {
                    return $("#cardFoto").attr("src") === "" || $("#cardFoto").attr("src") === undefined;
                },
                extension: "jpg|jpeg|png"
            }
        },
        messages: {
            nim: {
                required: "NIM tidak boleh kosong.",
                digits: "NIM hanya boleh berisi angka.",
                minlength: "NIM belum lengkap (minimal 8 digit)."
            },
            nama: {
                required: "Nama lengkap tidak boleh kosong.",
                minlength: "Nama lengkap minimal harus 5 karakter."
            },
            email: {
                required: "Email tidak boleh kosong.",
                email: "Format email tidak valid (Contoh: mhs@univ.ac.id)."
            },
            nohp: {
                required: "Nomor HP tidak boleh kosong.",
                minlength: "Nomor HP belum lengkap.",
                pattern: "Nomor HP harus diawali dengan +62 dan hanya berisi angka."
            },
            jk: {
                required: "Silakan pilih jenis kelamin Anda.",
            },
            prodi: {
                required: "Silakan pilih Program Studi."
            },
            alamat: {
                required: "Alamat tidak boleh kosong.",
                minlength: "Alamat minimal harus 10 karakter."
            },
            foto: {
                required: "Pas foto wajib diunggah.",
                extension: "Format file harus JPG, JPEG, atau PNG."
            }
        },
        errorPlacement: function(error, element) {
            if (element.attr("name") == "jk") {
                error.appendTo("#error-jk");
            } else {
                error.insertAfter(element);
            }
        },
        submitHandler: function(form) {
            
            $("#resNim").text($("#nim").val());
            $("#resNama").text($("#nama").val());
            $("#resEmail").text($("#email").val());
            $("#resNoHp").text($("#nohp").val());
            $("#resJk").text($("input[name='jk']:checked").val());
            $("#resProdi").text($("#prodi").val());
            $("#resAlamat").text($("#alamat").val());

            
            $("#boxForm").slideUp(500, function() {
                $("#boxCard").slideDown(500);
            });
            return false; 
        }
    });


    // =========================================================
    // 3. LOGIKA LIVE PREVIEW FOTO & VALIDASI FILTERS (MAKS 2MB)
    // =========================================================
    $("#foto").change(function() {
        var file = this.files[0];
        
        if (file) {
            var fileSize = file.size / 1024 / 1024; // Hitung ukuran file dalam MB
            var fileType = file.type;

            // Validasi tipe format gambar eksternal
            if (fileType !== "image/jpeg" && fileType !== "image/jpg" && fileType !== "image/png") {
                alert("Format file salah! Sistem hanya menerima ekstensi JPG, JPEG, atau PNG.");
                clearFotoInput();
                return false;
            }

            // Validasi ukuran kapasitas dokumen (Maksimal 2 MB)
            if (fileSize > 2) {
                alert("Ukuran file terlalu besar! Batas maksimal file adalah 2 MB.");
                clearFotoInput();
                return false;
            }

            // Membaca file biner lokal untuk direndering menjadi preview visual
            var reader = new FileReader();
            reader.onload = function(e) {
                // Jalankan sinkronisasi gambar ke form preview dan card pendaftaran sekaligus
                $("#previewFoto").attr("src", e.target.result);
                $("#cardFoto").attr("src", e.target.result);
            };
            reader.readAsDataURL(file);
        }
    });

    // Fungsi pembantu membersihkan memori lampiran gambar yang gagal validasi
    function clearFotoInput() {
        $("#foto").val("");
        $("#previewFoto").attr("src", "https://via.placeholder.com/105x140?text=3x4+Photo");
        $("#cardFoto").attr("src", "");
    }


    // =========================================================
    // 4. LOGIKA TOMBOL AKSI (EDIT, RESET, PRINT, UBAH GAMBAR)
    // =========================================================
    
    // Tombol Edit Kembali ke Form
    $("#btnEdit").click(function() {
        $("#boxCard").slideUp(500, function() {
            $("#boxForm").slideDown(500);
        });
    });

    // Tombol Reset Formulir
    $("#btnReset").click(function() {
        clearFotoInput();
        $("#nohp").val("+62"); // Kembalikan default text input no hp ke +62
        $("#formMahasiswa").validate().resetForm();
    });

    // LOGIKA TOMBOL DOWNLOAD PDF (TARUH DI BAGIAN ATAS TOMBOL UBAH GAMBAR)
    $("#btnPrint").click(function() {
        // Mengambil elemen kartu di dalam boxCard untuk jadi PDF
        var element = document.getElementById('boxCard');
        
        // Mengambil nama yang diinput user untuk nama file otomatis
        var namaMhs = $("#nama").val() || "Mahasiswa";

        var opt = {
            margin:       0.5,
            filename:     'Kartu_Pendaftaran_' + namaMhs + '.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true }, // Skala 2 supaya teks dan pas foto tajam
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        // Jalankan fungsi download
        html2pdf().set(opt).from(element).save();
    });
    // Tombol Ubah Gambar Langsung dari Komponen Kartu
    $("#btnUbahGambar").click(function() {
        $("#foto").click(); 
    });


    //KUNCI INPUT NIM (MURNI HANYA ANGKA)
 // Cegah ketikan huruf dari keyboard
    $("#nim").on("keypress", function(e) {
        var charCode = (e.which) ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false; 
        }
    });

    // Bersihkan paksa jika user nekat klik kanan lalu paste teks berhuruf
    $("#nim").on("input", function() {
        var cleanValue = $(this).val().replace(/[^0-9]/g, '');
        $(this).val(cleanValue);
    });

    // LOGIKA UNTUK INPUT NAMA (HANYA HURUF & SPASI)
     // Blokir keyboard jika pengguna mencoba mengetik angka/simbol di input nama
    $("#nama").on("keypress", function(e) {
        var charCode = (e.which) ? e.which : e.keyCode;
        // Mengizinkan Huruf Besar (65-90), Huruf Kecil (97-122), dan Spasi (32)
        if ((charCode < 65 || charCode > 90) && (charCode < 97 || charCode > 122) && charCode != 32 && charCode > 31) {
            return false;
        }
    });
// Antisipasi copas angka/karakter selain huruf ke input nama
    $("#nama").on("input", function() {
        $(this).val($(this).val().replace(/[^a-zA-A a-zA-Z\s]/g, ''));
    });
});