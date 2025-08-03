import { Box, Flex, Image, Text, VStack, useColorMode } from "@chakra-ui/react";
import { useState } from "react";
import Login from "./Login";
import Signup from "./Signup";
import GoogleAuth from "./GoogleAuth";
import unegramLogoLight from "../../../public/UNEGRAM-07.png";
import unegramLogoDark from "../../../public/UNEGRAM-08.png";

const AuthForm = () => {
	const [isLogin, setIsLogin] = useState(true);
	const { colorMode } = useColorMode();
	const logoSrc = colorMode === "light" ? unegramLogoLight : unegramLogoDark;

	return (
		<>
			<Box border={"1px solid gray"} borderRadius={4} padding={5}>
				<VStack spacing={4}>
					<Image src={logoSrc} h={24} cursor={"pointer"} alt='Instagram' />

					{isLogin ? <Login /> : <Signup />}

					{/* ---------------- OR -------------- */}
					<Flex alignItems={"center"} justifyContent={"center"} my={4} gap={1} w={"full"}>
						<Box flex={2} h={"1px"} bg={"gray.400"} />
						<Text mx={1} color={"white"}>
							OR
						</Text>
						<Box flex={2} h={"1px"} bg={"gray.400"} />
					</Flex>

					<GoogleAuth prefix={isLogin ? "Iniciar sesión" : "Registrarse"} />
				</VStack>
			</Box>

			<Box border={"1px solid gray"} borderRadius={4} padding={5}>
				<Flex alignItems={"center"} justifyContent={"center"}>
					<Box mx={2} fontSize={14}>
						{isLogin ? "No tienes una cuenta?" : "Ya tienes una cuenta?"}
					</Box>
					<Box onClick={() => setIsLogin(!isLogin)} color={"blue.500"} cursor={"pointer"}>
						{isLogin ? "Registrarse" : "Iniciar sesión"}
					</Box>
				</Flex>
			</Box>
		</>
	);
};

export default AuthForm;
