// Importação de bibliotecas
const express = require('express'); // Framework para criar o servidor web
const loki = require('lokijs');    // Banco de dados leve que salva em arquivo JSON
const path = require('path');     // Biblioteca nativa para manipular caminhos de pastas

const app = express();
app.use(express.json()); // Middleware: faz a API entender quando enviamos dados em JSON

// Configura o servidor para entregar os arquivos da pasta 'public' (HTML, CSS, JS do front)
app.use(express.static(path.join(__dirname, 'public')));

// Inicialização do Banco de Dados LokiJS
const db = new loki('finance.json', {
    autoload: true,            // Carrega o arquivo automaticamente ao iniciar
    autoloadCallback: databaseInitialize, // Função que roda após carregar o banco
    autosave: true,            // Salva alterações automaticamente
    autosaveInterval: 4000     // Salva a cada 4 segundos se houver mudanças
});

let transactions; // Variável global que guardará nossa coleção de dados

function databaseInitialize() {
    // Tenta buscar a coleção "transactions", se não existir, cria uma nova
    transactions = db.getCollection("transactions");
    if (transactions === null) {
        transactions = db.addCollection("transactions");
    }
    console.log("Banco de dados pronto e arquivo 'finance.json' verificado!");
}

// ROTA GET: O Navegador pede a lista de transações
app.get('/transactions', (req, res) => {
    // Retorna todos os dados da coleção para o Front-end
    res.json(transactions.find());
});

// ROTA POST: O Navegador envia uma nova transação para salvar
app.post('/transactions', (req, res) => {
    const { description, amount, type } = req.body;
    
    // Insere o novo objeto no banco de dados
    const newEntry = transactions.insert({ 
        description, 
        amount: parseFloat(amount), // Garante que o valor seja um número
        type 
    });
    
    res.status(201).json(newEntry); // Responde com o item criado e status de sucesso
});

// ROTA RAIZ: Garante que ao acessar o endereço, o arquivo index.html seja aberto
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// O comando 'process.env.PORT' permite que o servidor na nuvem escolha a porta.
// Se não houver uma porta definida pela nuvem, ele usa a 3000 (para o seu Termux).
const PORT = process.env.PORT || 3000;

// Mudamos de 'localhost' para '0.0.0.0' para que o site aceite conexões externas
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando com sucesso na porta ${PORT}`);
});
