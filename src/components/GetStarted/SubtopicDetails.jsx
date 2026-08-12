/* eslint-disable */
import { Text, Center, Image, useMediaQuery } from "@chakra-ui/react";
import SyntaxHighlighter from "react-syntax-highlighter";
import { tomorrowNight } from "react-syntax-highlighter/dist/esm/styles/hljs";
import React, { useEffect, useState } from "react";
import { getSubTopicDetails, getUserProgress, toggleUserProgress } from "../../api/getStarted";
import useContent from "../../hooks/useContent";
import useAuth from "../../hooks/useAuth";
import { Box, Button, useToast } from "@chakra-ui/react";
import { CheckIcon } from "@chakra-ui/icons";

function TextWithLineBreaks({ text }) {
  const lines = text.split("\n");

  return (
    <>
      {lines.map((line, index) => (
        <Text key={index} mb={"15px"}>
          {line}
        </Text>
      ))}
    </>
  );
}

const SubtopicDetails = () => {
  const { subTopicSelected } = useContent();
  const [subtopic, setSubtopic] = useState();
  const [isMobile] = useMediaQuery("(max-width: 768px)");
  const { token, user } = useAuth();
  const toast = useToast();
  const [isCompleted, setIsCompleted] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    getSubTopicDetails(subTopicSelected).then((res) => {
      setSubtopic(res);
    });
    
    if (token?.access) {
      getUserProgress(token.access)
        .then((completedIds) => {
          setIsCompleted(completedIds.includes(parseInt(subTopicSelected)));
        })
        .catch((err) => {
          console.error("Failed to fetch user progress", err);
          setIsCompleted(false);
        });
    }
  }, [subTopicSelected, token]);

  const handleToggleProgress = async () => {
    if (!token?.access) {
      toast({
        title: "Login Required",
        description: "Please log in to track your progress.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    setIsToggling(true);
    try {
      const res = await toggleUserProgress(subTopicSelected, token.access);
      if (res?.status === "marked") {
        setIsCompleted(true);
        toast({ title: "Marked as complete", status: "success", duration: 2000 });
      } else if (res?.status === "unmarked") {
        setIsCompleted(false);
        toast({ title: "Marked as incomplete", status: "info", duration: 2000 });
      }
    } catch (e) {
      toast({ title: "Error", description: "Could not update progress", status: "error", duration: 2000 });
    }
    setIsToggling(false);
  };

  return (
    <div
      className={
        isMobile
          ? " text-white w-[100vw] mt-[8vh] p-5 "
          : "sub text-white w-3/4 ml-[25vw] mt-[5vh] pd-12 p-5"
      }
    >
      <div className="flex justify-between items-center w-full">
        <div className="text-5xl font-head font-bold">{subtopic?.sub_topic}</div>
        <Button 
          bg={isCompleted ? "green.400" : "transparent"}
          color={isCompleted ? "white" : "blue.300"}
          border="2px solid"
          borderColor={isCompleted ? "green.400" : "blue.400"}
          _hover={{
            bg: isCompleted ? "green.500" : "whiteAlpha.200",
            borderColor: isCompleted ? "green.500" : "blue.300"
          }}
          leftIcon={isCompleted ? <CheckIcon /> : undefined}
          onClick={handleToggleProgress}
          isLoading={isToggling}
          borderRadius="8px"
          px={6}
          fontWeight="bold"
          transition="all 0.2s"
        >
          {isCompleted ? "Completed" : "Mark as Complete"}
        </Button>
      </div>
      <div className="pt-12">
        {subtopic?.note?.map((item, idx) => (
          <Box key={idx} marginBottom="4vh">
            {item?.Description && item?.Image1 && (
              <div className="flex rounded bg-surface mb-5 p-5">
                <Box flex="1">
                  <TextWithLineBreaks text={item?.Description} />
                </Box>
                <Box flex="1">
                  <Center>
                    <Image
                      src={item?.Image1}
                      alt=""
                      maxH="auto"
                      maxW="450px"
                      width="100%"
                    />
                  </Center>
                </Box>
              </div>
            )}

            {item?.Description && item?.Image2 && (
              <div className="flex rounded bg-surface mb-5 p-5">
                <Box flex="1" marginBottom="4vh">
                  <Center>
                    <Image
                      src={item?.Image2}
                      alt=""
                      maxH="auto"
                      maxW="450px"
                      width="100%"
                    />
                  </Center>
                </Box>
                <Box flex="1" marginBottom="2vh">
                  <TextWithLineBreaks text={item?.Description} />
                </Box>
              </div>
            )}

            {item?.Image1 && item?.Image2 && (
              <div
                className="flex rounded bg-surface mb-5 p-5"
                marginBottom="4vh"
              >
                <Box flex="1">
                  <Center>
                    <Image
                      rounded={"5px"}
                      src={item?.Image1}
                      alt=""
                      maxH="auto"
                      maxW="450px"
                      width="100%"
                    />
                  </Center>
                </Box>
                <Box flex="1">
                  <Center>
                    <Image
                      rounded={"5px"}
                      src={item?.Image2}
                      alt=""
                      maxH="auto"
                      maxW="450px"
                      width="100%"
                    />
                  </Center>
                </Box>
              </div>
            )}

            {item?.Description && item?.Code_snippet && (
              <div
                className="flex rounded bg-surface mb-5 p-5"
                style={{
                  width: "100%",
                  flexDirection: "row",
                  alignItems: "flex-start",
                }}
                marginBottom="4vh"
              >
                <pre style={{ width: "50%", display: "flex" }}>
                  <SyntaxHighlighter
                    children={item?.Code_snippet}
                    language="cpp"
                    style={tomorrowNight}
                  />
                </pre>

                <Box width={"50%"} padding={"10px"}>
                  <TextWithLineBreaks text={item?.Description} />
                </Box>
              </div>
            )}

            {item?.Image1 && item?.Code_snippet && (
              <div
                className="flex rounded bg-surface mb-5 p-5"
                marginBottom="4vh"
              >
                <Box flex="1" marginBottom="4vh">
                  <SyntaxHighlighter
                    children={item?.Code_snippet}
                    language="cpp"
                    style={tomorrowNight}
                  />
                </Box>
                <Box flex="1" marginBottom="4vh">
                  <Center>
                    <Image
                      src={item?.Image1}
                      alt=""
                      maxH="auto"
                      maxW="450px"
                      width="100%"
                    />
                  </Center>
                </Box>
              </div>
            )}

            {!item.Code_snippet &&
              !item.Image1 &&
              !item.Image2 &&
              item?.Description && (
                <Box marginBottom="1vh">
                  <TextWithLineBreaks text={item?.Description} />
                </Box>
              )}

            {!item.Code_snippet &&
              !item.Image1 &&
              !item.Image2 &&
              !item?.Description && (
                <Box height="1em" marginBottom="1vh">
                  <br />
                </Box>
              )}

            {!item.Code_snippet &&
              item.Image1 &&
              !item.Image2 &&
              !item?.Description && (
                <Box marginBottom="3vh">
                  <Center>
                    <Image
                      src={item?.Image1}
                      alt=""
                      maxH="auto"
                      maxW="450px"
                      width="100%"
                    />
                  </Center>
                </Box>
              )}

            {item.Code_snippet &&
              !item.Image1 &&
              !item.Image2 &&
              !item?.Description && (
                <Box marginBottom="1vh">
                  <pre style={{ marginLeft: "3vw", marginRight: "3vw" }}>
                    <SyntaxHighlighter
                      children={item?.Code_snippet}
                      language="cpp"
                      style={tomorrowNight}
                    />
                  </pre>
                </Box>
              )}
          </Box>
        ))}
      </div>
    </div>
  );
};

export default SubtopicDetails;
