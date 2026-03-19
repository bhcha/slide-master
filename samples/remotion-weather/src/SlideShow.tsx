import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  interpolate,
} from "remotion";
import "./slides.css";

const FRAMES_PER_SLIDE = 100;
const FADE_DURATION = 15;

const Slide: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, FADE_DURATION, FRAMES_PER_SLIDE - FADE_DURATION, FRAMES_PER_SLIDE],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const Slide1: React.FC = () => (
  <div className="layout-header-body-footer">
    <div className="slide">
      <div className="slide-header">
        <span className="badge">날씨</span>
        <h1>오늘의 날씨</h1>
        <p>서울</p>
      </div>
      <div className="slide-body">
        <p>오늘 서울의 날씨를 한눈에 확인하세요.</p>
        <p>기온, 습도, 강수 확률까지 상세하게 알려드립니다.</p>
      </div>
      <div className="slide-footer">
        <p>Weather Report</p>
        <p>2026.03.19</p>
      </div>
    </div>
  </div>
);

const Slide2: React.FC = () => (
  <div className="layout-blank-canvas">
    <div className="slide">
      <div className="slide-header" />
      <div className="slide-body">
        <h2>오늘의 날씨</h2>
        <div className="slide-grid-3">
          <div className="card">
            <h2>기온</h2>
            <p>12°C / 18°C</p>
          </div>
          <div className="card">
            <h2>습도</h2>
            <p>55%</p>
          </div>
          <div className="card">
            <h2>강수 확률</h2>
            <p>20%</p>
          </div>
        </div>
        <div className="slide-grid-2">
          <div className="card">
            <h2>바람</h2>
            <p>북서풍 3.2 m/s</p>
          </div>
          <div className="card">
            <h2>미세먼지</h2>
            <p>보통</p>
          </div>
        </div>
        <div className="overlay-bar">
          <p>맑음 — 외출하기 좋은 날씨입니다</p>
        </div>
      </div>
      <div className="slide-footer" />
    </div>
  </div>
);

const Slide3: React.FC = () => (
  <div className="layout-blank-canvas">
    <div className="slide">
      <div className="slide-header" />
      <div className="slide-body">
        <h2>내일의 날씨</h2>
        <div className="slide-grid-3">
          <div className="card">
            <h2>기온</h2>
            <p>10°C / 15°C</p>
          </div>
          <div className="card">
            <h2>습도</h2>
            <p>70%</p>
          </div>
          <div className="card">
            <h2>강수 확률</h2>
            <p>60%</p>
          </div>
        </div>
        <div className="slide-grid-2">
          <div className="card">
            <h2>바람</h2>
            <p>남동풍 5.1 m/s</p>
          </div>
          <div className="card">
            <h2>미세먼지</h2>
            <p>나쁨</p>
          </div>
        </div>
        <div className="overlay-bar">
          <p>흐리고 비 — 우산을 챙기세요</p>
        </div>
      </div>
      <div className="slide-footer" />
    </div>
  </div>
);

export const SlideShow: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={FRAMES_PER_SLIDE}>
        <Slide><Slide1 /></Slide>
      </Sequence>
      <Sequence from={FRAMES_PER_SLIDE} durationInFrames={FRAMES_PER_SLIDE}>
        <Slide><Slide2 /></Slide>
      </Sequence>
      <Sequence from={FRAMES_PER_SLIDE * 2} durationInFrames={FRAMES_PER_SLIDE}>
        <Slide><Slide3 /></Slide>
      </Sequence>
    </AbsoluteFill>
  );
};
