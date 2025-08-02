import { Box, Flex, Tooltip, useColorMode } from "@chakra-ui/react";
import { HiOutlineBell, HiBell } from "react-icons/hi2";
import { Link } from "react-router-dom";

const Notifications = ({ active }) => {
	const { colorMode } = useColorMode();
	const iconColor = colorMode === "light" ? "#000" : "#fff";
	return (
		<Link to="/notifications" style={{ width: "100%" }}>
			<Tooltip
				hasArrow
				label={"Notificaciones"}
				placement='right'
				ml={1}
				openDelay={500}
				display={{ base: "block", md: "none" }}
			>
				<Flex
					alignItems={"center"}
					gap={4}
					_hover={{ bg: "whiteAlpha.400" }}
					borderRadius={6}
					p={2}
					w={{ base: 10, md: "full" }}
					justifyContent={{ base: "center", md: "flex-start" }}
					bg={active ? "whiteAlpha.300" : "transparent"}
					cursor="pointer"
				>
					{active ? (
						<HiBell size={25} color={iconColor} />
					) : (
						<HiOutlineBell size={25} color={iconColor} />
					)}
					<Box display={{ base: "none", md: "block" }}>Notificaciones</Box>
				</Flex>
			</Tooltip>
		</Link>
	);
};

export default Notifications;
