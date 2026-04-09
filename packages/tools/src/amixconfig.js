let configsInfo = null;

const use = (attributs) => {
  const { encryptionType } = attributs;
  configsInfo = configsInfo
    ? {
        ...configsInfo,
        ...attributs,
      }
    : {
        ...attributs,
      };
};
const AmixConfig = {
  use,
  configs: configsInfo,
};

export { configsInfo };

export default AmixConfig;
