Este projeto automatiza testes de cadastro de usuários em um sistema web usando Node.js e Selenium WebDriver. Ele realiza testes como cadastro válido, cadastro repetido, campos vazios e até tentativas de XSS, gerando screenshots e um relatório JSON com os resultados.

Para rodar, você precisa ter Node.js, um navegador compatível (como Chrome) e um servidor local (XAMPP, WAMP, etc.). É necessário instalar a biblioteca Selenium via npm install selenium-webdriver.

O script principal é testeAutomatizadoCadastro.js, que acessa a página de cadastro, preenche os campos, clica no botão de cadastro e registra o resultado de cada teste. Todas as screenshots são salvas na pasta assets/screenshots e o relatório final é salvo em relatorioCadastro.json.

Os testes incluem cadastro válido, cadastro repetido, campos vazios (username, email ou senha) e tentativas de XSS. É possível adicionar novos casos editando o array testesCadastro dentro do script.

Para personalizar, ajuste a URL do sistema (TARGET_URL), altere o seletor do botão de cadastro se necessário e, se o site for lento, você pode aumentar o tempo de espera (TIMEOUT_MS).

O projeto é útil para automatizar testes repetitivos, registrar falhas, gerar evidências visuais e agilizar o controle de qualidade de formulários de cadastro.
