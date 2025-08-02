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
			bg: {
				default: "#fafafa",
				_dark: "#111",
			},
			text: {
				default: "#222",
				_dark: "#fff",
			},
			border: {
				default: "#dbdbdb",
				_dark: "#262626",
			},
			card: {
				default: "#fff",
				_dark: "#181818",
			},
			primary: {
				default: "#0095f6",
				_dark: "#0095f6",
			},
			hover: {
				default: "#e8f0fe",
				_dark: "#4D4D4D",
			},
			follow_unfollow: {
				default: "#0095f6",
				_dark: "#0095f6",
			},
			follow_unfollow_hover: {
				default: "#4D4D4D",
				_dark: "#e8f0fe",	
			},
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
