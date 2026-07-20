async function getMinecraftSkin(username) {
  try {
    const elyUrl = `http://skinsystem.ely.by/skins/${username}.png`;
    const elyRes = await fetch(elyUrl);
    if (elyRes.status === 200) {
      return elyUrl;
    }

    const mojangRes = await fetch(
      `https://api.mojang.com/users/profiles/minecraft/${username}`,
    );
    if (mojangRes.ok) {
      const { id } = await mojangRes.json();

      const profileRes = await fetch(
        `https://sessionserver.mojang.com/session/minecraft/profile/${id}`,
      );
      if (profileRes.ok) {
        const profile = await profileRes.json();
        const texturesProp = profile.properties.find(
          (p) => p.name === "textures",
        );

        if (texturesProp) {
          const texturesData = JSON.parse(
            Buffer.from(texturesProp.value, "base64").toString(),
          );
          if (texturesData.textures?.SKIN?.url) {
            return texturesData.textures.SKIN.url;
          }
        }
      } else {
        return `https://tlauncher.org/catalog/nickname/download/tlauncher_${encodeURIComponent(username)}.png`;
      }
    }
  } catch (error) {
    console.error("Oops! Something went wrong fetching the skin 😭", error);
  }

  return null; // Total wipeout, no skin found 💀
}

module.exports = getMinecraftSkin;
