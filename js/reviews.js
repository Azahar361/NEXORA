import { db, auth } from "./firebase.js";
import { collection, query, where, getDocs, doc, setDoc, onSnapshot }
    from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const name = new URLSearchParams(location.search).get("name");
const found = await getDocs(query(collection(db, "products"), where("name", "==", name)));

if (!found.empty) {
    const productId = found.docs[0].id;

    document.querySelector("main").insertAdjacentHTML("beforeend", `
        <div class="product-card" style="max-width:500px; margin:20px auto;">
            <h3>Ratings & Reviews</h3>
            <p id="nx-average"></p>
            <form id="nx-review" style="display:none; flex-direction:column; gap:10px;">
                <select name="rating" required>
                    <option value="">Rating chuno</option>
                    <option value="5">★★★★★</option>
                    <option value="4">★★★★</option>
                    <option value="3">★★★</option>
                    <option value="2">★★</option>
                    <option value="1">★</option>
                </select>
                <textarea name="text" rows="3" maxlength="400" placeholder="Apna review likho" required></textarea>
                <button style="padding:12px;background:#111827;color:#fff;border:0;">Submit Review</button>
            </form>
            <a id="nx-login" href="login.html">Review dene ke liye Login karein</a>
            <div id="nx-list"></div>
        </div>`);

    const form = document.getElementById("nx-review");

    onAuthStateChanged(auth, user => {
        form.style.display = user ? "flex" : "none";
        document.getElementById("nx-login").style.display = user ? "none" : "";
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        const user = auth.currentUser;
        try {
            await setDoc(doc(db, "reviews", productId + "_" + user.uid), {
                productId,
                userId: user.uid,
                userName: (user.displayName || "Customer").slice(0, 40),
                rating: Number(form.elements.rating.value),
                text: form.elements.text.value.trim(),
                date: new Date().toLocaleDateString("en-IN")
            });
            form.reset();
        } catch (error) {
            console.error(error);
            alert("Review save nahi hua.");
        }
    });

    onSnapshot(query(collection(db, "reviews"), where("productId", "==", productId)), snapshot => {
        const reviews = snapshot.docs.map(d => d.data());
        const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        document.getElementById("nx-average").textContent = reviews.length
            ? `★ ${average.toFixed(1)} (${reviews.length} reviews)` : "Abhi koi review nahi.";

        const list = document.getElementById("nx-list");
        list.textContent = "";
        for (const r of reviews) {
            const item = document.createElement("div");
            item.style.cssText = "border-top:1px solid #eee; margin-top:12px; padding-top:12px;";
            item.textContent = `${"★".repeat(r.rating)}  ${r.userName} · ${r.date}\n${r.text}`;
            item.style.whiteSpace = "pre-line";
            list.append(item);
        }
    });
}