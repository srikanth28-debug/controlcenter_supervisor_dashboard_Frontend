import { useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "./AuthContext";

function Callback() {
  const { setClaims, setUser } = useAuth();

  useEffect(() => {
    const fetchTokens = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (!code) {
        console.error("No authorization code found in URL");
        return;
      }

      try {
        const response = await fetch(
          "https://us-east-2z6intcsrt.auth.us-east-2.amazoncognito.com/oauth2/token",
          {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
              grant_type: "authorization_code",
              client_id: "4le2evp9pli1seku9nbrbho3mh",
              code,
              redirect_uri: "http://localhost:3000/callback", // must match Cognito app settings
            }),
          }
        );

        const data = await response.json();

        // Save tokens in sessionStorage
        sessionStorage.setItem("id_token", data.id_token);
        sessionStorage.setItem("access_token", data.access_token);

        // Decode ID token → claims
        const decoded = jwtDecode(data.id_token);
        console.log("Decoded claims:", decoded);

        // Push into AuthContext
        setClaims(decoded);
        setUser({ email: decoded.email, username: decoded["cognito:username"] });

      } catch (err) {
        console.error("Error fetching tokens:", err);
      }
    };

    fetchTokens();
  }, [setClaims, setUser]);

  return <p>Redirecting…</p>;
}

export default Callback;
