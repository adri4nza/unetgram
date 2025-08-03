import { Box, Button, Flex, Link, Tooltip, useColorMode } from "@chakra-ui/react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { InstagramMobileLogo } from "../../assets/constants";
import { FaMoon, FaSun } from "react-icons/fa";

import { BiLogOut } from "react-icons/bi";
import useLogout from "../../hooks/useLogout";
import SidebarItems from "./SidebarItems";
import unegramLogoLight from "../../../public/UNEGRAM-07.png";
import unegramLogoDark from "../../../public/UNEGRAM-08.png";
import unegramMobileLogoDark from "../../../public/UNEGRAM_movil-dark.png";
import unegramMobileLogoLigth from "../../../public/UNEGRAM_movil-ligth.png";
import ThemeToggle from "../Common/ThemeToggle";


const Sidebar = () => {
	const { handleLogout, isLoggingOut } = useLogout();
	const { pathname } = useLocation();
	const { colorMode, toggleColorMode } = useColorMode();
	const logoSrc = colorMode === "light" ? unegramLogoLight : unegramLogoDark;
	const mobileLogoSrc = colorMode === "light" ? unegramMobileLogoLigth : unegramMobileLogoDark;
	return (
		<Box
			height={"100vh"}
			borderRight={"1px solid"}
			borderColor={"whiteAlpha.300"}
			py={8}
			position={"sticky"}
			top={0}
			left={0}
			px={{ base: 2, md: 4 }}
		>
			<Flex direction={"column"} gap={10} w='full' height={"full"}>
				<Link to={"/"} as={RouterLink} pl={2} display={{ base: "none", md: "block" }} cursor='pointer'>
					<Box as="img" src={logoSrc} alt="Unegram logo" height="60px" />
				</Link>
				<Link
					to={"/"}
					as={RouterLink}
					p={2}
					display={{ base: "block", md: "none" }}
					borderRadius={6}
					_hover={{
						bg: "whiteAlpha.200",
					}}
					w={12}
					minW={0}
					maxW="90px"
					justifyContent="center"
					alignItems="center"
					cursor='pointer'
				>
					<Box as="img" src={mobileLogoSrc} alt="Unetgram mobile logo" w="50px" />
				</Link>
				<Flex direction={"column"} gap={5} cursor={"pointer"}>
					<SidebarItems currentPath={pathname} />
				</Flex>

				{/* THEME TOGGLE */}
				<ThemeToggle placement={"flex-start"} mb={2} />

				{/* LOGOUT */}
				<Tooltip
					hasArrow
					label={"Logout"}
					placement='right'
					ml={1}
					openDelay={500}
					display={{ base: "block", md: "none" }}
				>
					<Flex
						onClick={handleLogout}
						alignItems={"center"}
						gap={4}
						_hover={{ bg: "whiteAlpha.400" }}
						borderRadius={6}
						p={2}
						w={{ base: 10, md: "full" }}
						mt={"auto"}
						justifyContent={{ base: "center", md: "flex-start" }}
					>
						<BiLogOut size={25} />
						<Button
							display={{ base: "none", md: "block" }}
							variant={"ghost"}
							_hover={{ bg: "transparent" }}
							isLoading={isLoggingOut}
						>
							Cerrar sesion
						</Button>
					</Flex>
				</Tooltip>
			</Flex>
		</Box>
	);
};

export default Sidebar;
