function main(config) {
  // 1. 筛选有效节点（保留港日台新，剔除倍率/到期/流量提示等无效节点）
  const generalRegex = /香港|日本|台湾|新加坡|HK|JP|TW|SG|狮城|🇭🇰|🇯🇵|🇹🇼|🇸🇬/i;
  const hkRegex = /香港|HK|🇭🇰/i;
  const jpRegex = /日本|JP|🇯🇵/i;
  const aiRegex = /日本|台湾|新加坡|JP|TW|SG|狮城|🇯🇵|🇹🇼|🇸🇬/i;
  const excludeRegex = /倍率|剩余|到期|官网|流量|3x|5x|Traffic|Expire/i;

  const validProxies = (config.proxies || []).filter(
    (p) => generalRegex.test(p.name) && !excludeRegex.test(p.name)
  );
  config.proxies = validProxies;

  const allNames = validProxies.map((p) => p.name);
  const hkNames = validProxies
    .filter((p) => hkRegex.test(p.name))
    .map((p) => p.name);
  const jpNames = validProxies
    .filter((p) => jpRegex.test(p.name))
    .map((p) => p.name);
  const aiNames = validProxies
    .filter((p) => aiRegex.test(p.name))
    .map((p) => p.name);

  // 2. 建立策略组（对齐最新模板结构）
  config["proxy-groups"] = [
    {
      name: "节点选择",
      type: "select",
      proxies: [
        "所有节点-自动测速",
        "香港-自动测速",
        "日本-自动测速",
        "AI-自动测速",
        ...(allNames.length > 0 ? allNames : ["DIRECT"])
      ]
    },
    {
      name: "AI",
      type: "select",
      proxies: [
        "AI-自动测速",
        "日本-自动测速",
        ...(aiNames.length > 0 ? aiNames : allNames)
      ]
    },
    {
      name: "Spotify",
      type: "select",
      proxies: [
        "香港-自动测速",
        ...(hkNames.length > 0 ? hkNames : allNames)
      ]
    },
    {
      name: "所有节点-自动测速",
      type: "url-test",
      url: "https://cp.cloudflare.com/generate_204",
      interval: 300,
      tolerance: 50,
      proxies: allNames.length > 0 ? allNames : ["DIRECT"]
    },
    {
      name: "香港-自动测速",
      type: "url-test",
      url: "https://cp.cloudflare.com/generate_204",
      interval: 300,
      tolerance: 50,
      proxies: hkNames.length > 0 ? hkNames : allNames
    },
    {
      name: "日本-自动测速",
      type: "url-test",
      url: "https://cp.cloudflare.com/generate_204",
      interval: 300,
      tolerance: 50,
      proxies: jpNames.length > 0 ? jpNames : allNames
    },
    {
      name: "AI-自动测速",
      type: "url-test",
      url: "https://cp.cloudflare.com/generate_204",
      interval: 300,
      tolerance: 50,
      proxies: aiNames.length > 0 ? aiNames : allNames
    }
  ];

  // 3. 配置远程规则集
  config["rule-providers"] = {
    openai: {
      type: "http",
      behavior: "domain",
      format: "mrs",
      url: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/openai.mrs",
      path: "./ruleset/openai.mrs",
      interval: 86400
    },
    gemini: {
      type: "http",
      behavior: "domain",
      format: "mrs",
      url: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/google-gemini.mrs",
      path: "./ruleset/google-gemini.mrs",
      interval: 86400
    },
    spotify: {
      type: "http",
      behavior: "domain",
      format: "mrs",
      url: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/spotify.mrs",
      path: "./ruleset/spotify.mrs",
      interval: 86400
    }
  };

  // 4. 分流规则（对齐最新模板顺序）
  config["rules"] = [
    // 1. 核心基础设施
    "DOMAIN-KEYWORD,github,节点选择",
    "DOMAIN-SUFFIX,jsdelivr.net,节点选择",

    // 2. Spotify 专项
    "RULE-SET,spotify,Spotify",

    // 3. AI 专项
    "RULE-SET,openai,AI",
    "RULE-SET,gemini,AI",
    
    // 4. 国内域名与 IP 直连
    "GEOSITE,CN,DIRECT",
    "GEOIP,LAN,DIRECT",
    "GEOIP,CN,DIRECT",

    // 5. 兜底规则
    "MATCH,节点选择"
  ];

  return config;
}
