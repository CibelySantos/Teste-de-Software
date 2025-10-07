const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const path = require("path");
let relatorio = [];

const TARGET_URL = "http://localhost/Cibely/Teste%20de%20Software/login.php"; 
const SCREENSHOT_DIR = path.join(__dirname, "assets", "screenshots");
const TIMEOUT_MS = 5000;

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

function salvarScreenshot(base64, nomeArquivo) {
	const filePath = path.join(SCREENSHOT_DIR, nomeArquivo);
	fs.writeFileSync(filePath, base64, "base64");
	return filePath;
}

async function testarLogin(username, password, descricao) {
	let driver = await new Builder().forBrowser("chrome").build();
	let status = "pass";
	let mensagem = "";

	try {
		console.log(`\n🔹 Testando: ${descricao}`);
		await driver.get(TARGET_URL);

		await driver.wait(until.elementLocated(By.name("username")), TIMEOUT_MS);
		await driver.findElement(By.name("username")).sendKeys(username);

		await driver.wait(until.elementLocated(By.name("password")), TIMEOUT_MS);
		await driver.findElement(By.name("password")).sendKeys(password);

		await driver.wait(until.elementLocated(By.css("button[name='login']")), TIMEOUT_MS);
		await driver.findElement(By.css("button[name='login']")).click();

		await driver.sleep(2000); 
		let bodyText = await driver.findElement(By.tagName("body")).getText();

		if (bodyText.toLowerCase().includes("sucesso") || bodyText.toLowerCase().includes("bem-vindo")) {
			mensagem = "Login realizado com sucesso!";
		} else if (bodyText.toLowerCase().includes("inválido") || bodyText.toLowerCase().includes("erro")) {
			mensagem = "Falha no login detectada!";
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

const testes = [
	{ username: "admin", password: "1234", descricao: "Login correto" },
	{ username: "admin", password: "senhaErrada", descricao: "Senha incorreta" },
	{ username: "", password: "1234", descricao: "Campo usuário vazio" },
	{ username: "admin", password: "", descricao: "Campo senha vazio" },
	{ username: "<script>", password: "1234", descricao: "Tentativa de XSS" },
];

(async () => {
	if (!Array.isArray(testes) || testes.length === 0) {
		console.log("⚠️ Nenhum teste configurado. Edite o array `testes` para adicionar casos.");
		return;
	}

	for (let t of testes) {
		await testarLogin(t.username, t.password, t.descricao);
	}

	fs.writeFileSync("relatorio.json", JSON.stringify(relatorio, null, 2));
	console.log("\n✅ Relatório final salvo em relatorio.json");
})();