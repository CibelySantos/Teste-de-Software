<?php
include 'db.php';

if(isset($_POST['register'])){
    $username = $_POST['username'];
    $email    = $_POST['email'];
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT);

    $check = $conn->prepare("SELECT id FROM users WHERE username=? OR email=?");
    $check->bind_param("ss", $username, $email);
    $check->execute();
    $check->store_result();

    if($check->num_rows > 0){
        echo "Usuário ou email já existe!";
    } else {
        $stmt = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $username, $email, $password);
        if($stmt->execute()){
            echo "Cadastro realizado com sucesso!";
        } else {
            echo "Erro no cadastro!";
        }
        $stmt->close();
    }
    $check->close();
}
?>
<link rel="stylesheet" href="style.css">
<form method="POST">
    <input type="text" name="username" placeholder="Usuário" required><br>
    <input type="email" name="email" placeholder="Email" required><br>
    <input type="password" name="password" placeholder="Senha" required><br>
    <button type="submit" name="register">Cadastrar</button>
</form>