import { SCENES } from '../../data/scenes';
import { getSceneMedia } from '../../lib/manifest';
import { SceneStage } from '../cinema/SceneStage';
import { SectionShell } from '../layout/SectionShell';

interface TheScenesProps {
  commentaryEnabled?: boolean;
}

export function TheScenes({ commentaryEnabled = false }: TheScenesProps) {
  return (
    <SectionShell id="scenes" chapterId="scenes" allowSticky className="bg-ink">
      {SCENES.map((scene, idx) => (
        <SceneStage
          key={scene.id}
          scene={scene}
          media={getSceneMedia(scene.folder)}
          index={idx}
          commentaryEnabled={commentaryEnabled}
        />
      ))}
    </SectionShell>
  );
}
