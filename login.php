<?php
include 'db.php';
session_start();

if(isset($_POST['login'])){
    $username = $_POST['username'];
    $password = $_POST['password'];

    $stmt = $conn->prepare("SELECT id, password FROM users WHERE username=?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $stmt->store_result();
    $stmt->bind_result($id, $hashed_password);
    $stmt->fetch();

    if($stmt->num_rows > 0 && password_verify($password, $hashed_password)){
        $_SESSION['user_id'] = $id;
        $_SESSION['username'] = $username;
        echo "Login realizado com sucesso! Bem-vindo, $username";
    } else {
        echo "Usuário ou senha inválidos!";
    }
    $stmt->close();
}
?>
<link rel="stylesheet" href="style.css">
<form method="POST">
    <input type="text" name="username" placeholder="Usuário" required><br>
    <input type="password" name="password" placeholder="Senha" required><br>
    <button type="submit" name="login">Login</button>
</form>