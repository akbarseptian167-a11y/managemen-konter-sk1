/* =========================================
   API SPREADSHEETS
========================================= */

const API_DETAIL =
"https://api.apispreadsheets.com/data/3dyEmAqxKtE4yOQq/";

const DETAIL_ACCESS =
"901a7103d3ce12b8041efbd106c6bf4a";

const DETAIL_SECRET =
"b109251231c9682a346bce44bfa5aa77";

const API_SUMMARY =
"https://api.apispreadsheets.com/data/SSpNTusV0NyTp5dX/";

const SUMMARY_ACCESS =
"adb8aa5d2b7100b736deace0541ba641";

const SUMMARY_SECRET =
"6e5b7bfc25c931551c6c6bc4c2fb56f0";

/* =========================================
   LOCAL STORAGE
========================================= */

let sales =
JSON.parse(
localStorage.getItem("sales")
) || [];

let saldo =
JSON.parse(
localStorage.getItem("saldo")
) || {

    fazzpay:0,
    kuota:0,
    pulsa:0

};

let saldoHistory =
JSON.parse(
localStorage.getItem(
"saldoHistory"
)
) || [];
/* =========================================
   TAMBAH SALDO
========================================= */

function tambahSaldoForm(){

    const type =
    document.getElementById(
        "saldoType"
    ).value;

    const nominal =
    Number(
        document.getElementById(
            "saldoNominal"
        ).value
    );

    if(
        !nominal ||
        nominal <= 0
    ){

        alert(
            "Nominal tidak valid"
        );

        return;

    }

    saldo[type] += nominal;

    saldoHistory.push({

        waktu:
        new Date()
        .toLocaleString(),

        jenis:type,

        nominal:nominal

    });

    saveData();

    document.getElementById(
        "saldoNominal"
    ).value = "";

    render();

}

/* =========================================
   RENDER RIWAYAT SALDO
========================================= */

function renderSaldoHistory(){

    const container =
    document.getElementById(
        "saldoHistoryList"
    );

    if(!container){
        return;
    }

    let html = "";

    saldoHistory
    .slice()
    .reverse()
    .forEach(item=>{

        html +=
        `
        <div class="item">

            <b>
            ${item.jenis.toUpperCase()}
            </b>

            <br>

            ${item.waktu}

            <br>

            Tambah Saldo :

            ${rupiah(
                item.nominal
            )}

        </div>
        `;

    });

    if(
        saldoHistory.length === 0
    ){

        html =
        `
        <div class="item">

        Belum ada
        riwayat saldo

        </div>
        `;

    }

    container.innerHTML =
    html;

}
/* =========================================
   TAMBAH PENJUALAN
========================================= */

function addSale(){

    const kategori =
    document.getElementById(
        "kategori"
    ).value;

    const metode =
    document.getElementById(
        "metode"
    ).value;

    const nama =
    document.getElementById(
        "nama"
    ).value;

    const modal =
    Number(
        document.getElementById(
            "modal"
        ).value
    );

    const jual =
    Number(
        document.getElementById(
            "jual"
        ).value
    );

    const qty =
    Number(
        document.getElementById(
            "qty"
        ).value
    );

    if(
        !kategori ||
        !nama ||
        !modal ||
        !jual ||
        !qty
    ){

        alert(
            "Lengkapi data terlebih dahulu"
        );

        return;

    }

    const totalModal =
    modal * qty;

    let metodeFinal =
    metode;

    if(
        kategori ===
        "elektrik"
    ){

        if(!metode){

            alert(
                "Pilih sumber saldo"
            );

            return;

        }

        if(
            metode ===
            "kuota"
        ){

            if(
                saldo.kuota <
                totalModal
            ){

                alert(
                    "Saldo Kuota tidak cukup"
                );

                return;

            }

            saldo.kuota -=
            totalModal;

        }

        if(
            metode ===
            "pulsa"
        ){

            if(
                saldo.pulsa <
                totalModal
            ){

                alert(
                    "Saldo Pulsa tidak cukup"
                );

                return;

            }

            saldo.pulsa -=
            totalModal;

        }

    }

    if(
        kategori ===
        "tf"
    ){

        metodeFinal =
        "fazzpay";

        if(
            saldo.fazzpay <
            totalModal
        ){

            alert(
                "Saldo Fazzpay tidak cukup"
            );

            return;

        }

        saldo.fazzpay -=
        totalModal;

    }

    const profit =
    (jual - modal)
    * qty;

    const data = {

        qty:qty,

        jual:jual,

        nama:nama,

        modal:modal,

        waktu:
        new Date()
        .toLocaleString(),

        metode:
        metodeFinal,

        profit:profit,

        kategori:
        kategori,

        total_jual:
        jual * qty,

        total_modal:
        totalModal

    };

    sales.push(data);

    saveData();

    kirimDetail(data);

    document.getElementById(
        "nama"
    ).value = "";

    document.getElementById(
        "modal"
    ).value = "";

    document.getElementById(
        "jual"
    ).value = "";

    document.getElementById(
        "qty"
    ).value = "1";

    render();

}

/* =========================================
   KIRIM DETAIL KE API SPREADSHEETS
========================================= */

function kirimDetail(data){

    fetch(
        API_DETAIL,
        {

            method:"POST",

            headers:{

                "accessKey":
                DETAIL_ACCESS,

                "secretKey":
                DETAIL_SECRET,

                "Content-Type":
                "application/json"

            },

            body:JSON.stringify(data)

        }

    )

    .then(res=>{

        console.log(
            "DETAIL STATUS:",
            res.status
        );

    })

    .catch(err=>{

        console.log(
            "DETAIL ERROR:",
            err
        );

    });

}
/* =========================================
   RENDER SEMUA
========================================= */

function render(){

    renderDashboard();

    renderSales();

    renderSaldoHistory();

}

/* =========================================
   TOTAL TRANSAKSI
========================================= */

function getTotalPenjualan(){

    return sales.length;

}

/* =========================================
   TOTAL MODAL
========================================= */

function getTotalModal(){

    let total = 0;

    sales.forEach(item=>{

        total += Number(
            item.total_modal || 0
        );

    });

    return total;

}

/* =========================================
   TOTAL PROFIT
========================================= */

function getTotalProfit(){

    let total = 0;

    sales.forEach(item=>{

        total += Number(
            item.profit || 0
        );

    });

    return total;

}

/* =========================================
   TOTAL OMSET
========================================= */

function getTotalOmset(){

    let total = 0;

    sales.forEach(item=>{

        total += Number(
            item.total_jual || 0
        );

    });

    return total;

}

/* =========================================
   RINGKASAN SALDO
========================================= */

function getSaldoSummary(){

    return {

        saldo_fazzpay:
        saldo.fazzpay,

        saldo_kuota:
        saldo.kuota,

        saldo_pulsa:
        saldo.pulsa

    };

}
/* =========================================
   TUTUP TOKO
========================================= */

function closeStore(){

    if(
        sales.length === 0
    ){

        alert(
            "Belum ada transaksi"
        );

        return;

    }

    const summary = {

        tanggal:
        new Date()
        .toLocaleString(),

        pemasukan:0,

        pengeluaran:0,

        saldo_kuota:
        saldo.kuota,

        saldo_pulsa:
        saldo.pulsa,

        total_modal:
        getTotalModal(),

        total_profit:
        getTotalProfit(),

        saldo_fazzpay:
        saldo.fazzpay,

        total_penjualan:
        getTotalPenjualan()

    };

    fetch(
        API_SUMMARY,
        {

            method:"POST",

            headers:{

                "accessKey":
                SUMMARY_ACCESS,

                "secretKey":
                SUMMARY_SECRET,

                "Content-Type":
                "application/json"

            },

           body:JSON.stringify(summary)
        }

    )

    .then(res=>{

        if(
            res.status === 201 ||
            res.ok
        ){

            const result =
            document.getElementById(
                "result"
            );

            if(result){

                result.innerHTML =

                "<h3>Laporan Tutup Toko</h3>" +

                "<p>Total Transaksi : " +
                summary.total_penjualan +
                "</p>" +

                "<p>Total Modal : " +
                rupiah(
                    summary.total_modal
                ) +
                "</p>" +

                "<p>Total Profit : " +
                rupiah(
                    summary.total_profit
                ) +
                "</p>" +

                "<p>Saldo Fazzpay : " +
                rupiah(
                    summary.saldo_fazzpay
                ) +
                "</p>" +

                "<p>Saldo Kuota : " +
                rupiah(
                    summary.saldo_kuota
                ) +
                "</p>" +

                "<p>Saldo Pulsa : " +
                rupiah(
                    summary.saldo_pulsa
                ) +
                "</p>" +

                "<p><b>Data berhasil dikirim ke Summary</b></p>" +

                "<p><b>Data penjualan berhasil dihapus</b></p>";

            }

            sales = [];

            saveData();

            render();

        }else{

            alert(
                "Gagal mengirim Summary"
            );

        }

    })

    .catch(err=>{

        console.log(
            "SUMMARY ERROR:",
            err
        );

        alert(
            "Gagal mengirim Summary"
        );

    });

}

/* =========================================
   LOAD PERTAMA
========================================= */

/* =========================================
   SHOW PAGE
========================================= */

function show(id){

    document
    .querySelectorAll(".page")
    .forEach(page=>{

        page.classList.remove(
            "active"
        );

    });

    const target =
    document.getElementById(id);

    if(target){

        target.classList.add(
            "active"
        );

    }

}

/* =========================================
   SAVE DATA
========================================= */

function saveData(){

    localStorage.setItem(
        "sales",
        JSON.stringify(sales)
    );

    localStorage.setItem(
        "saldo",
        JSON.stringify(saldo)
    );

    localStorage.setItem(
        "saldoHistory",
        JSON.stringify(
            saldoHistory
        )
    );

}

/* =========================================
   FORMAT RUPIAH
========================================= */

function rupiah(nominal){

    return new Intl.NumberFormat(
        "id-ID",
        {
            style:"currency",
            currency:"IDR"
        }
    ).format(
        nominal || 0
    );

}

/* =========================================
   RENDER DASHBOARD
========================================= */

function renderDashboard(){

    const fazz =
    document.getElementById(
        "fazz"
    );

    const kuota =
    document.getElementById(
        "kuota"
    );

    const pulsa =
    document.getElementById(
        "pulsa"
    );

    if(fazz){

        fazz.innerText =
        rupiah(
            saldo.fazzpay
        );

    }

    if(kuota){

        kuota.innerText =
        rupiah(
            saldo.kuota
        );

    }

    if(pulsa){

        pulsa.innerText =
        rupiah(
            saldo.pulsa
        );

    }

    document.getElementById(
        "dashboardModal"
    ).innerText =
    rupiah(
        getTotalModal()
    );

    document.getElementById(
        "dashboardProfit"
    ).innerText =
    rupiah(
        getTotalProfit()
    );

    document.getElementById(
        "dashboardOmset"
    ).innerText =
    rupiah(
        getTotalOmset()
    );

    document.getElementById(
        "totalSales"
    ).innerText =
    getTotalPenjualan();

}

/* =========================================
   RENDER PENJUALAN
========================================= */

function renderSales(){

    const salesList =
    document.getElementById(
        "salesList"
    );

    if(!salesList){
        return;
    }

    let html = "";

    sales.forEach(
    (item,index)=>{

        html += `
        <div class="item">

            <b>${item.nama}</b>

            <br>

            ${item.kategori}

            <br>

            Qty :
            ${item.qty}

            <br>

            Modal :
            ${rupiah(item.modal)}

            <br>

            Jual :
            ${rupiah(item.jual)}

            <br>

            Profit :
            ${rupiah(item.profit)}

            <br><br>

            <button
            onclick="hapusPenjualan(${index})">

            Hapus

            </button>

        </div>
        `;

    });

    salesList.innerHTML =
    html ||
    "<div class='item'>Belum ada transaksi</div>";

    document.getElementById(
        "salesCount"
    ).innerText =
    sales.length;

    document.getElementById(
        "totalModal"
    ).innerText =
    rupiah(
        getTotalModal()
    );

    document.getElementById(
        "totalProfit"
    ).innerText =
    rupiah(
        getTotalProfit()
    );

    document.getElementById(
        "totalOmset"
    ).innerText =
    rupiah(
        getTotalOmset()
    );

}

/* =========================================
   HAPUS PENJUALAN
========================================= */

function hapusPenjualan(index){

    sales.splice(
        index,
        1
    );

    saveData();

    render();

}
render();