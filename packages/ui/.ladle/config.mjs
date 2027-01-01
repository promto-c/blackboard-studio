/** @type {import('@ladle/react').UserConfig} */
export default {
  addons: {
    a11y: {
      enabled: true,
    },
    control: {
      enabled: true,
    },
    source: {
      enabled: true,
    },
    width: {
      enabled: true,
      options: {
        inspector: 360,
        panel: 640,
        canvas: 1024,
      },
    },
  },
  expandStoryTree: true,
  outDir: 'dist-workbench',
  stories: 'stories/**/*.stories.{ts,tsx}',
};
