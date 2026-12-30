import { useState } from "react";
import { supabase } from "../../lib/supabase";

function CommitteeLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    async function handleLogin(event) {
        event.preventDefault();

        setErrorMessage("");

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            setErrorMessage(error.message);
        }
    }

    return (
        <div className="committeeLogin">
            <h2>Committee Login</h2>

            <form onSubmit={handleLogin}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    required
                />

                <button type="submit">
                    Login
                </button>

                {errorMessage && <p>{errorMessage}</p>}
            </form>
        </div>
    );
}

export default CommitteeLogin;