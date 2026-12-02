
export async function loadComponents() {

    const [headerResponse, footerResponse] =
        await Promise.all([
            fetch("/components/header.html"),
            fetch("/components/footer.html")
        ]);

    if (!headerResponse.ok || !footerResponse.ok) {
        throw new Error("Unable to load components.");
    }

    document.getElementById("header").innerHTML =
        await headerResponse.text();

    document.getElementById("footer").innerHTML =
        await footerResponse.text();

    document.getElementById("footerYear").textContent =
        new Date().getFullYear();

}
