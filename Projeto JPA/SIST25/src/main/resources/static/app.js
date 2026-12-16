const API_BASE = "/api";

let cacheClientes = [];
let cacheVeiculos = [];
let cacheOrdens = [];

const loginSection = document.getElementById("loginSection");
const heroSection = document.getElementById("heroSection");
const dashboardSection = document.getElementById("dashboardSection");
const btnLogout = document.getElementById("btnLogout");
const toastFeedback = document.getElementById("toastFeedback");

function mostrarToast(mensagem) {
    toastFeedback.textContent = `✅ ${mensagem}`;
    toastFeedback.classList.remove("hidden");
    setTimeout(() => toastFeedback.classList.add("hidden"), 3500);
}

async function carregarCotacaoDolar() {
    const ticker = document.getElementById("usdTicker");
    try {
        const res = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL");
        const data = await res.json();
        const valor = parseFloat(data.USDBRL.bid).toFixed(2);
        ticker.textContent = `💵 USD: R$ ${valor}`;
    } catch (err) {
        ticker.textContent = "💵 USD: R$ 5,75 (Offline)";
    }
}

carregarCotacaoDolar();

document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const loginError = document.getElementById("loginError");
    loginError.classList.add("hidden");

    const usuario = document.getElementById("loginUser").value.trim();
    const senha = document.getElementById("loginPass").value.trim();

    let autenticado = false;

    try {
        const res = await fetch(`${API_BASE}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario, senha })
        });
        autenticado = res.ok;
    } catch (err) {
        autenticado = usuario === "admin" && senha === "123456";
    }

    if (!autenticado) {
        loginError.textContent = "⚠️ Usuário ou senha incorretos.";
        loginError.classList.remove("hidden");
        return;
    }

    loginSection.classList.add("hidden");
    heroSection.classList.remove("hidden");
    btnLogout.classList.remove("hidden");
});

document.getElementById("btnEnterDashboard").addEventListener("click", () => {
    heroSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    carregarTodosOsModulos();
});

btnLogout.addEventListener("click", () => {
    heroSection.classList.add("hidden");
    dashboardSection.classList.add("hidden");
    btnLogout.classList.add("hidden");
    loginSection.classList.remove("hidden");
});

document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".nav-tab").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll(".module-view").forEach((v) => v.classList.add("hidden"));

        tab.classList.add("active");
        document.getElementById(tab.dataset.target).classList.remove("hidden");
    });
});

async function carregarTodosOsModulos() {
    await carregarClientes();
    await carregarVeiculos();
    await carregarOrdens();
}

const cepInput = document.getElementById("cep");
const enderecoInput = document.getElementById("endereco");
const telefoneInput = document.getElementById("telefone");

cepInput.addEventListener("input", (e) => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 8);
    if (v.length > 5) v = v.replace(/^(\d{5})(\d)/, "$1-$2");
    e.target.value = v;
});

cepInput.addEventListener("blur", async () => {
    const cepLimpo = cepInput.value.replace(/\D/g, "");
    if (cepLimpo.length !== 8) return;

    try {
        enderecoInput.value = "A consultar ViaCEP...";
        const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        const dados = await res.json();

        if (!dados.erro) {
            enderecoInput.value = `${dados.logradouro}, ${dados.bairro} - ${dados.localidade}/${dados.uf}`;
            document.getElementById("numero").focus();
        } else {
            enderecoInput.value = "";
            alert("CEP não encontrado.");
        }
    } catch (err) {
        enderecoInput.value = "";
    }
});

telefoneInput.addEventListener("input", (e) => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 11);
    if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
    else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, "($1) $2-$3");
    else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5})$/, "($1) $2");
    e.target.value = v;
});

document.getElementById("cadastroForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const novoCliente = {
        nome: document.getElementById("nome").value.trim(),
        cep: cepInput.value.trim(),
        numero: document.getElementById("numero").value.trim(),
        endereco: enderecoInput.value.trim(),
        telefone: telefoneInput.value.trim(),
        observacao: document.getElementById("observacao").value.trim(),
        ativo: true
    };

    try {
        const res = await fetch(`${API_BASE}/cadastros`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novoCliente)
        });
        if (!res.ok) throw new Error();
    } catch (err) {
        const lista = JSON.parse(localStorage.getItem("tf_clientes") || "[]");
        novoCliente.id = lista.length ? Math.max(...lista.map((i) => i.id)) + 1 : 1;
        lista.push(novoCliente);
        localStorage.setItem("tf_clientes", JSON.stringify(lista));
    }

    e.target.reset();
    mostrarToast("Cliente cadastrado com sucesso!");
    carregarClientes();
});

async function carregarClientes() {
    try {
        const res = await fetch(`${API_BASE}/cadastros`);
        if (!res.ok) throw new Error();
        cacheClientes = await res.json();
    } catch (err) {
        cacheClientes = JSON.parse(localStorage.getItem("tf_clientes") || "[]");
    }

    renderizarClientes(cacheClientes);
    atualizarSelectClientes();
}

function renderizarClientes(lista) {
    document.getElementById("totalClientes").textContent = `${lista.length} REGISTRO(S)`;
    const tbody = document.getElementById("cadastrosList");
    tbody.innerHTML = "";

    lista.forEach((c) => {
        const ativo = c.ativo !== false;
        tbody.innerHTML += `
      <tr>
        <td><strong>#${c.id}</strong></td>
        <td>${c.nome}</td>
        <td>${c.telefone}</td>
        <td><span class="status-pill ${ativo ? "status-ativo" : "status-inativo"}">${ativo ? "ATIVO" : "INATIVO"}</span></td>
        <td>
          <div class="action-group">
            <button class="btn-mini btn-view" onclick="verCliente(${c.id})">VER</button>
            <button class="btn-mini btn-del" onclick="excluirCliente(${c.id})">EXCLUIR</button>
          </div>
        </td>
      </tr>`;
    });
}

function verCliente(id) {
    const c = cacheClientes.find((item) => item.id === id);
    if (!c) return;

    document.getElementById("detailIdBadge").textContent = `CLIENTE #${c.id}`;
    document.getElementById("detailContent").innerHTML = `
    <div class="detail-grid">
      <div><strong>Nome:</strong> ${c.nome}</div>
      <div><strong>Telefone:</strong> ${c.telefone}</div>
      <div><strong>CEP:</strong> ${c.cep}</div>
      <div><strong>Número:</strong> ${c.numero}</div>
      <div class="detail-full"><strong>Endereço:</strong> ${c.endereco}</div>
      <div class="detail-full"><strong>Observação:</strong> ${c.observacao}</div>
    </div>`;
}

async function excluirCliente(id) {
    if (!confirm(`Tem certeza que deseja excluir o Cliente #${id}?`)) return;

    try {
        const res = await fetch(`${API_BASE}/cadastros/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error();
    } catch (err) {
        const lista = cacheClientes.filter((c) => c.id !== id);
        localStorage.setItem("tf_clientes", JSON.stringify(lista));
    }

    mostrarToast("Cliente excluído!");
    carregarClientes();
}

document.getElementById("searchClientes").addEventListener("input", (e) => {
    const t = e.target.value.toLowerCase();
    renderizarClientes(
        cacheClientes.filter((c) => String(c.id).includes(t) || c.nome.toLowerCase().includes(t))
    );
});

function atualizarSelectClientes() {
    const select = document.getElementById("veiculoCliente");
    select.innerHTML = `<option value="">-- Selecione um cliente (Opcional) --</option>`;
    cacheClientes.forEach((c) => {
        select.innerHTML += `<option value="${c.id}">${c.nome}</option>`;
    });
}

const veiculoForm = document.getElementById("veiculoForm");
const btnCancelarVeiculo = document.getElementById("btnCancelarVeiculo");

veiculoForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const idEdicao = document.getElementById("veiculoId").value;
    const clienteId = document.getElementById("veiculoCliente").value;
    const clienteObj = cacheClientes.find((c) => String(c.id) === String(clienteId));

    const payload = {
        placa: document.getElementById("placa").value.trim().toUpperCase(),
        modelo: document.getElementById("modelo").value.trim(),
        ano: parseInt(document.getElementById("ano").value, 10),
        cliente: clienteObj ? { id: clienteObj.id, nome: clienteObj.nome } : null
    };

    try {
        const url = idEdicao ? `${API_BASE}/veiculos/${idEdicao}` : `${API_BASE}/veiculos`;
        const method = idEdicao ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
    } catch (err) {
        let lista = JSON.parse(localStorage.getItem("tf_veiculos") || "[]");
        if (idEdicao) {
            lista = lista.map((v) => (String(v.id) === String(idEdicao) ? { ...payload, id: Number(idEdicao) } : v));
        } else {
            payload.id = lista.length ? Math.max(...lista.map((i) => i.id)) + 1 : 1;
            lista.push(payload);
        }
        localStorage.setItem("tf_veiculos", JSON.stringify(lista));
    }

    resetarFormVeiculo();
    mostrarToast(idEdicao ? "Registro atualizado!" : "Veículo cadastrado com sucesso!");
    carregarVeiculos();
});

async function carregarVeiculos() {
    try {
        const res = await fetch(`${API_BASE}/veiculos`);
        if (!res.ok) throw new Error();
        cacheVeiculos = await res.json();
    } catch (err) {
        cacheVeiculos = JSON.parse(localStorage.getItem("tf_veiculos") || "[]");
    }

    renderizarVeiculos(cacheVeiculos);
    atualizarSelectVeiculos();
}

function renderizarVeiculos(lista) {
    document.getElementById("totalVeiculos").textContent = `${lista.length} REGISTRO(S)`;
    const tbody = document.getElementById("veiculosList");
    tbody.innerHTML = "";

    lista.forEach((v) => {
        const nomeDono = v.cliente ? v.cliente.nome : "Não vinculado";
        tbody.innerHTML += `
      <tr>
        <td><strong>#${v.id}</strong></td>
        <td><strong>${v.placa}</strong></td>
        <td>${v.modelo}</td>
        <td>${v.ano}</td>
        <td>${nomeDono}</td>
        <td>
          <div class="action-group">
            <button class="btn-mini btn-edit" onclick="editarVeiculo(${v.id})">EDITAR</button>
            <button class="btn-mini btn-del" onclick="excluirVeiculo(${v.id})">EXCLUIR</button>
          </div>
        </td>
      </tr>`;
    });
}

function editarVeiculo(id) {
    const v = cacheVeiculos.find((item) => item.id === id);
    if (!v) return;

    document.getElementById("veiculoId").value = v.id;
    document.getElementById("placa").value = v.placa;
    document.getElementById("modelo").value = v.modelo;
    document.getElementById("ano").value = v.ano;
    document.getElementById("veiculoCliente").value = v.cliente ? v.cliente.id : "";

    document.getElementById("veiculoFormTitle").textContent = `EDITANDO VEÍCULO #${v.id}`;
    document.getElementById("btnSalvarVeiculo").textContent = "ATUALIZAR VEÍCULO";
    btnCancelarVeiculo.classList.remove("hidden");
}

function resetarFormVeiculo() {
    veiculoForm.reset();
    document.getElementById("veiculoId").value = "";
    document.getElementById("veiculoFormTitle").textContent = "NOVO VEÍCULO";
    document.getElementById("btnSalvarVeiculo").textContent = "CADASTRAR VEÍCULO";
    btnCancelarVeiculo.classList.add("hidden");
}

btnCancelarVeiculo.addEventListener("click", resetarFormVeiculo);

async function excluirVeiculo(id) {
    if (!confirm(`Confirmar exclusão definitiva do Veículo #${id}?`)) return;

    try {
        const res = await fetch(`${API_BASE}/veiculos/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error();
    } catch (err) {
        const lista = cacheVeiculos.filter((v) => v.id !== id);
        localStorage.setItem("tf_veiculos", JSON.stringify(lista));
    }

    mostrarToast("Registro excluído!");
    carregarVeiculos();
}

document.getElementById("searchVeiculos").addEventListener("input", (e) => {
    const t = e.target.value.toLowerCase();
    renderizarVeiculos(
        cacheVeiculos.filter(
            (v) => v.placa.toLowerCase().includes(t) || v.modelo.toLowerCase().includes(t)
        )
    );
});

function atualizarSelectVeiculos() {
    const select = document.getElementById("osVeiculo");
    select.innerHTML = `<option value="">-- Selecione um veículo (Opcional) --</option>`;
    cacheVeiculos.forEach((v) => {
        select.innerHTML += `<option value="${v.id}">${v.placa} - ${v.modelo}</option>`;
    });
}

const osForm = document.getElementById("osForm");
const btnCancelarOs = document.getElementById("btnCancelarOs");

osForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const idEdicao = document.getElementById("osId").value;
    const veiculoId = document.getElementById("osVeiculo").value;
    const veiculoObj = cacheVeiculos.find((v) => String(v.id) === String(veiculoId));

    const payload = {
        defeito: document.getElementById("defeito").value.trim(),
        valor: parseFloat(document.getElementById("valor").value),
        status: document.getElementById("statusOs").value,
        veiculo: veiculoObj ? { id: veiculoObj.id, placa: veiculoObj.placa, modelo: veiculoObj.modelo } : null
    };

    try {
        const url = idEdicao ? `${API_BASE}/ordens/${idEdicao}` : `${API_BASE}/ordens`;
        const method = idEdicao ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
    } catch (err) {
        let lista = JSON.parse(localStorage.getItem("tf_ordens") || "[]");
        if (idEdicao) {
            lista = lista.map((o) => (String(o.id) === String(idEdicao) ? { ...payload, id: Number(idEdicao) } : o));
        } else {
            payload.id = lista.length ? Math.max(...lista.map((i) => i.id)) + 1 : 1;
            lista.push(payload);
        }
        localStorage.setItem("tf_ordens", JSON.stringify(lista));
    }

    resetarFormOs();
    mostrarToast(idEdicao ? "Registro atualizado!" : "Ordem de Serviço aberta com sucesso!");
    carregarOrdens();
});

async function carregarOrdens() {
    try {
        const res = await fetch(`${API_BASE}/ordens`);
        if (!res.ok) throw new Error();
        cacheOrdens = await res.json();
    } catch (err) {
        cacheOrdens = JSON.parse(localStorage.getItem("tf_ordens") || "[]");
    }

    renderizarOrdens(cacheOrdens);
}

function renderizarOrdens(lista) {
    document.getElementById("totalOrdens").textContent = `${lista.length} REGISTRO(S)`;
    const tbody = document.getElementById("ordensList");
    tbody.innerHTML = "";

    lista.forEach((o) => {
        const placaTexto = o.veiculo ? `${o.veiculo.placa}` : "Avulso";
        const statusClass =
            o.status === "CONCLUÍDA"
                ? "status-concluida"
                : o.status === "EM ANDAMENTO"
                    ? "status-andamento"
                    : "status-aberta";

        tbody.innerHTML += `
      <tr>
        <td><strong>#${o.id}</strong></td>
        <td>${placaTexto}</td>
        <td>${o.defeito}</td>
        <td><strong>R$ ${Number(o.valor).toFixed(2)}</strong></td>
        <td><span class="status-pill ${statusClass}">${o.status}</span></td>
        <td>
          <div class="action-group">
            <button class="btn-mini btn-edit" onclick="editarOs(${o.id})">EDITAR</button>
            <button class="btn-mini btn-del" onclick="excluirOs(${o.id})">EXCLUIR</button>
          </div>
        </td>
      </tr>`;
    });
}

function editarOs(id) {
    const o = cacheOrdens.find((item) => item.id === id);
    if (!o) return;

    document.getElementById("osId").value = o.id;
    document.getElementById("osVeiculo").value = o.veiculo ? o.veiculo.id : "";
    document.getElementById("defeito").value = o.defeito;
    document.getElementById("valor").value = o.valor;
    document.getElementById("statusOs").value = o.status;

    document.getElementById("osFormTitle").textContent = `EDITANDO OS #${o.id}`;
    document.getElementById("btnSalvarOs").textContent = "ATUALIZAR ORDEM DE SERVIÇO";
    btnCancelarOs.classList.remove("hidden");
}

function resetarFormOs() {
    osForm.reset();
    document.getElementById("osId").value = "";
    document.getElementById("osFormTitle").textContent = "NOVA ORDEM DE SERVIÇO";
    document.getElementById("btnSalvarOs").textContent = "ABRIR ORDEM DE SERVIÇO";
    btnCancelarOs.classList.add("hidden");
}

btnCancelarOs.addEventListener("click", resetarFormOs);

async function excluirOs(id) {
    if (!confirm(`Confirmar exclusão definitiva da Ordem de Serviço #${id}?`)) return;

    try {
        const res = await fetch(`${API_BASE}/ordens/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error();
    } catch (err) {
        const lista = cacheOrdens.filter((o) => o.id !== id);
        localStorage.setItem("tf_ordens", JSON.stringify(lista));
    }

    mostrarToast("Registro excluído!");
    carregarOrdens();
}

document.getElementById("searchOrdens").addEventListener("input", (e) => {
    const t = e.target.value.toLowerCase();
    renderizarOrdens(
        cacheOrdens.filter(
            (o) =>
                o.defeito.toLowerCase().includes(t) ||
                o.status.toLowerCase().includes(t) ||
                (o.veiculo && o.veiculo.placa.toLowerCase().includes(t))
        )
    );
});

function exportarCSV(modulo) {
    const dados =
        modulo === "clientes" ? cacheClientes : modulo === "veiculos" ? cacheVeiculos : cacheOrdens;

    if (!dados.length) {
        alert("Não existem registros para exportar.");
        return;
    }

    const colunas = Object.keys(dados[0]);
    const linhas = [
        colunas.join(";"),
        ...dados.map((row) =>
            colunas
                .map((col) => {
                    const val = typeof row[col] === "object" && row[col] !== null ? JSON.stringify(row[col]) : row[col];
                    return `"${String(val ?? "").replace(/"/g, '""')}"`;
                })
                .join(";")
        )
    ];

    const blob = new Blob(["\uFEFF" + linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `turbofix_${modulo}.csv`;
    link.click();
}