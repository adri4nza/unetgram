import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { ChakraProvider } from "@chakra-ui/react";
import { extendTheme } from "@chakra-ui/react";
import { mode } from "@chakra-ui/theme-tools";
import { BrowserRouter } from "react-router-dom";
import { initEmailService } from "./utils/emailService";

initEmailService();

const styles = {
	global: (props) => ({
		body: {
			bg: `var(--chakra-colors-bg)`,
			color: `var(--chakra-colors-text)`,
		},
	}),
};	

const config = {
	initialColorMode: "dark",
	useSystemColorMode: false,
};

// 3. extend the theme
const theme = extendTheme({
	config,
	styles,
	semanticTokens: {
		colors: {
			bg: { default: "var(--color-bg)" },
			text: { default: "var(--color-text)" },
			border: { default: "var(--color-border)" },
			card: { default: "var(--color-card)" },
			primary: { default: "var(--color-primary)" },
			hover: { default: "var(--color-hover)" },
			follow_unfollow: { default: "var(--color-follow-unfollow)" },
			follow_unfollow_hover: { default: "var(--color-follow-unfollow-hover)" },
            chatlist_shadow: { default: "var(--color-chatlist-shadow)" },
            chatwindow_shadow: { default: "var(--color-chatwindow-shadow)" },
            chatmessage_own_text: { default: "var(--color-chatmessage-own-text)" },
            chatmessage_own_shadow: { default: "var(--color-chatmessage-own-shadow)" },
            chatmessage_shadow: { default: "var(--color-chatmessage-shadow)" },
            sidebar_icon: { default: "var(--color-sidebar-icon)" },
		},
	},
});

ReactDOM.createRoot(document.getElementById("root")).render(
	<React.StrictMode>
		<BrowserRouter>
			<ChakraProvider theme={theme}>
				<App />
			</ChakraProvider>
		</BrowserRouter>
	</React.StrictMode>
);
