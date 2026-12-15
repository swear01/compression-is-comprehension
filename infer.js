// 4-9 的正弦 MLP。前 256 項是 engine.py 的正弦表，後面是玩家給的 bias 和每個單元的五個權重。
const code = `
@group(0) @binding(0) var<storage, read> p: array<i32>;
@group(0) @binding(1) var<storage, read_write> pixels: array<i32>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
    let pos = vec3i(id);
    var s = 0;
    for (var i = 257u; i < arrayLength(&p); i += 5u) {
        let phase = p[i]*pos.x + p[i+1]*pos.y + p[i+2]*pos.z + p[i+3];
        s += (p[i+4] - 128) * p[phase & 255];
    }
    let index = (id.z * groups.y * 8 + id.y) * groups.x * 8 + id.x;
    pixels[index] = clamp(p[256] + ((s + 64) >> 7u), 0, 255);
}`;

self.inferGPU = async function ({ weights, sine }, { w, h, frames }) {
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) return;
  const device = await adapter.requestDevice();
  try {
    const module = device.createShaderModule({ code });
    const pipeline = await device.createComputePipelineAsync({ layout:'auto', compute:{ module, entryPoint:'main' } });
    const params = new Int32Array([...sine, ...weights]), size = w * h * frames * 4;
    const input = device.createBuffer({ size:params.byteLength, usage:GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    const output = device.createBuffer({ size, usage:GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
    const readback = device.createBuffer({ size, usage:GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(input, 0, params);
    const encoder = device.createCommandEncoder(), pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, device.createBindGroup({
      layout:pipeline.getBindGroupLayout(0),
      entries:[input, output].map((buffer, binding) => ({ binding, resource:{ buffer } }))
    }));
    pass.dispatchWorkgroups(w / 8, h / 8, frames);
    pass.end();
    encoder.copyBufferToBuffer(output, 0, readback, 0, size);
    device.queue.submit([encoder.finish()]);
    await readback.mapAsync(GPUMapMode.READ);
    let bin = '';
    for (const v of new Int32Array(readback.getMappedRange())) bin += String.fromCharCode(v);
    return btoa(bin);
  } finally { device.destroy(); }
};
