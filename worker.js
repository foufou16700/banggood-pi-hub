export default {
  async fetch(request, env) {
    // خدمة جميع الملفات الثابتة (index.html و validation-key.txt وغيرها)
    return env.ASSETS.fetch(request);
  },
};
