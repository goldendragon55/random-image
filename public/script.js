async function uploadFiles() {

    const files =
    document.getElementById("files").files;

    const formData =
    new FormData();

    for (let file of files) {
        formData.append("files", file);
    }

    const response =
    await fetch("/upload", {
        method: "POST",
        body: formData
    });

    const data =
    await response.json();

    document.getElementById("status")
    .innerText =
    "Upload Successful";
}