import { Box, Flex, Tooltip } from "@chakra-ui/react";
import { NotificationsLogo } from "../../assets/constants";

const Notifications = ({ active }) => {
	return (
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
			>
				<NotificationsLogo color={active ? "#3182ce" : undefined} />
				<Box display={{ base: "none", md: "block" }}>Notificaciones</Box>
			</Flex>
		</Tooltip>
	);
};

export default Notifications;
