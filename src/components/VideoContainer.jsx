import React, { useEffect, useState, useRef } from "react";
import { YOUTUBE_VIDEOS_API } from "../utils/constants";
import VideoCard from "./videocard";
import { Link } from "react-router-dom";
import Shimmer from "./Shimmer";

const VideoContainer = () => {
    const [videos, setVideos] = useState([]);
    const [nextPageToken, setNextPageToken] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const mainContentRef = useRef(null);

    useEffect(() => {
        getVideos();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const element = mainContentRef.current;
            if (!element) return;

            if (
                element.scrollTop + element.clientHeight >=
                element.scrollHeight - 100
            ) {
                if (!loading && nextPageToken) {
                    getVideos(nextPageToken);
                }
            }
        };

        const element = mainContentRef.current;
        if (element) {
            element.addEventListener("scroll", handleScroll);
        }

        return () => {
            if (element) {
                element.removeEventListener("scroll", handleScroll);
            }
        };
    }, [nextPageToken, loading]);

    const getVideos = async (token = "") => {
        if (loading) return;

        setLoading(true);
        setError(null);

        const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
        const baseUrl = import.meta.env.VITE_YOUTUBE_BASE_URL;

        let url = `${baseUrl}&key=${apiKey}`;

        if (token) {
            url += `&pageToken=${token}`;
        }

        console.log("Final URL:", url);

        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(await response.text());
            }

            const json = await response.json();

            setNextPageToken(json.nextPageToken || "");

            if (token) {
                setVideos((prev) => [...prev, ...json.items]);
            } else {
                setVideos(json.items);
            }

        } catch (err) {
            console.error("Error fetching videos:", err);
            setError("Failed to load videos. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (error) {
        return (
            <div className="text-center mt-10 text-red-500 font-semibold">
                {error}
            </div>
        );
    }

    return (
        <div
            id="main-content"
            ref={mainContentRef}
            className="flex flex-wrap justify-center overflow-y-auto h-screen"
        >
            {videos.length === 0 && loading && <Shimmer />}

            {videos.map((video, index) => {
                const videoId =
                    video.id?.videoId || video.id;

                return (
                    <Link
                        key={videoId + index}
                        to={"/watch/" + videoId}
                    >
                        <VideoCard video={video} />
                    </Link>
                );
            })}

            {loading && videos.length > 0 && <Shimmer />}
        </div>
    );
};

export default VideoContainer;
