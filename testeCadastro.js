const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const path = require("path");
let relatorio = [];

const TARGET_URL = "http://localhost/Cibely/Teste%20de%20Software/register.php"; 
const SCREENSHOT_DIR = path.join(__dirname, "assets", "screenshots");
const TIMEOUT_MS = 5000;

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

function salvarScreenshot(base64, nomeArquivo) {
	const filePath = path.join(SCREENSHOT_DIR, nomeArquivo);
	fs.writeFileSync(filePath, base64, "base64");
	return filePath;
}

async function testarCadastro(username, email, password, descricao) {
	let driver = await new Builder().forBrowser("chrome").build();
	let status = "pass";
	let mensagem = "";

	try {
		console.log(`\n🔹 Testando: ${descricao}`);
		await driver.get(TARGET_URL);

		await driver.wait(until.elementLocated(By.name("username")), TIMEOUT_MS);
		await driver.findElement(By.name("username")).sendKeys(username);

		await driver.wait(until.elementLocated(By.name("email")), TIMEOUT_MS);
		await driver.findElement(By.name("email")).sendKeys(email);

		await driver.wait(until.elementLocated(By.name("password")), TIMEOUT_MS);
		await driver.findElement(By.name("password")).sendKeys(password);

		await driver.wait(until.elementLocated(By.css("button[name='register']")), TIMEOUT_MS);
		await driver.findElement(By.css("button[name='register']")).click();

		await driver.sleep(2000);
		let bodyText = await driver.findElement(By.tagName("body")).getText();

		if (bodyText.toLowerCase().includes("sucesso") || bodyText.toLowerCase().includes("registrado")) {
			mensagem = "Cadastro realizado com sucesso!";
		} else if (bodyText.toLowerCase().includes("erro") || bodyText.toLowerCase().includes("já existe")) {
			mensagem = "Falha no cadastro detectada!";
			status = "fail";
		} else {
			mensagem = "Mensagem não reconhecida — verifique saída da página.";
			status = "indefinido";
		}

		const safeName = descricao.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_\-]/g, "");
		const screenshotName = `screenshot_${safeName}.png`;
		const base64 = await driver.takeScreenshot();
		const savedPath = salvarScreenshot(base64, screenshotName);

		console.log(`📸 Screenshot salva em: ${savedPath}`);
		relatorio.push({ teste: descricao, status, mensagem, screenshot: savedPath });

	} catch (err) {
		status = "fail";
		console.log("❌ Erro durante o teste:", err.message);

		try {
			const safeName = descricao.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_\-]/g, "");
			const screenshotName = `screenshot_erro_${safeName}.png`;
			const base64 = await driver.takeScreenshot();
			const savedPath = salvarScreenshot(base64, screenshotName);
			console.log(`⚠️ Screenshot de erro salva em: ${savedPath}`);
			relatorio.push({ teste: descricao, status, mensagem: err.message, screenshot: savedPath });
		} catch (e) {
			console.log("Não foi possível salvar screenshot de erro:", e.message);
			relatorio.push({ teste: descricao, status, mensagem: err.message, screenshot: null });
		}
	} finally {
		await driver.quit();
	}
}

const testesCadastro = [
	{ username: "novoUser", email: "novo@email.com", password: "1234", descricao: "Cadastro válido" },
	{ username: "novoUser", email: "novo@email.com", password: "1234", descricao: "Cadastro repetido" },
	{ username: "", email: "teste@email.com", password: "1234", descricao: "Campo username vazio" },
	{ username: "userX", email: "", password: "1234", descricao: "Campo email vazio" },
	{ username: "userX", email: "teste@email.com", password: "", descricao: "Campo senha vazio" },
	{ username: "<script>", email: "xss@email.com", password: "1234", descricao: "Tentativa de XSS" },
];

(async () => {
	if (!Array.isArray(testesCadastro) || testesCadastro.length === 0) {
		console.log("⚠️ Nenhum teste configurado. Edite o array `testesCadastro` para adicionar casos.");
		return;
	}

	for (let t of testesCadastro) {
		await testarCadastro(t.username, t.email, t.password, t.descricao);
	}

	fs.writeFileSync("relatorioCadastro.json", JSON.stringify(relatorio, null, 2));
	console.log("\n✅ Relatório final salvo em relatorioCadastro.json");
})();