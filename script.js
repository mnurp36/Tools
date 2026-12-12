
function checkSecurity() {
  document.getElementById("status").innerText =
    "PEMERIKSAAN SELESAI";
}

function checkPin() {
  let pin = document.getElementById("pin").value;

  if (pin === "1234") {
    document.getElementById("result").innerText =
      "Akses berhasil!";
  } else {
    document.getElementById("result").innerText =
      "PIN salah!";
  }
}

function generatePassword() {
  let chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$";
  let password = "";

  for (let i = 0; i < 16; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }

  document.getElementById("password").innerText = password;
}

function saveNote() {
  let note = document.getElementById("note").value;

  localStorage.setItem("protectNote", note);

  document.getElementById("saved").innerText =
    "Catatan berhasil disimpan!";
}

document.getElementById("note").value =
  localStorage.getItem("protectNote") || "";
