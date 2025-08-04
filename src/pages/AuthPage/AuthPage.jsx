import { Container, Flex, VStack, Box, Image } from "@chakra-ui/react";
import AuthForm from "../../components/AuthForm/AuthForm";
import ThemeToggle from "../../components/Common/ThemeToggle";
import unetgram_image from "../../../public/imagen-unet.png";

const AuthPage = () => {

	return (
		<Flex minH={"100vh"} justifyContent={"center"} alignItems={"center"} px={4} position="relative">
			<ThemeToggle placement="flex-end" position="absolute" top={4} right={4} zIndex={2} boxShadow="md" bg="card" />
			<Container maxW={"container.md"} padding={0}>
				<Flex justifyContent={"center"} alignItems={"center"} gap={10}>
					<Box display={{ base: "none", md: "block" }}>
						<Image src={unetgram_image} h={400} w={"auto"} alt='Imagen de Unetgram' />
					</Box>

					<VStack spacing={4} align={"stretch"}>
						<AuthForm />
					</VStack>
				</Flex>
			</Container>
		</Flex>
	);
};

export default AuthPage;
