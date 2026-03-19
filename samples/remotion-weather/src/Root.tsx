import { Composition } from "remotion";
import { SlideShow } from "./SlideShow";

export const Root: React.FC = () => {
  return (
    <Composition
      id="SlideShow"
      component={SlideShow}
      durationInFrames={300}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
