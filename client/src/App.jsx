
import { useState } from 'react'
import axios from 'axios'
import './App.css'

export default function App() {
  const [prompt, setPrompt] = useState('A cozy cabin in the snowy mountains at sunset')
  const [imageUrl, setImageUrl] = useState('')
  const [textInput, setTextInput] = useState('Say hello world in a friendly tone')
  const [ttsResult, setTtsResult] = useState(null)
  const [videoGen, setVideoGen] = useState(null)
  const [videoStatus, setVideoStatus] = useState(null)
  const [chatInput, setChatInput] = useState('Explain overfitting in 1 sentence')
  const [chatResponse, setChatResponse] = useState('')

  const generateImage = async () => {
    setImageUrl('')
    const r = await axios.post('/api/images/text2img', { prompt })
    const url = r.data?.output?.[0] || r.data?.proxy_links?.[0]
    if (url) setImageUrl(url)
  }

  const tts = async () => {
    setTtsResult(null)
    try {
      const r = await axios.post('/api/tts', { text: textInput })
      setTtsResult(r.data)
    } catch (e) {
      alert('TTS not configured on server (.env)')
    }
  }

  const genVideo = async () => {
    setVideoGen(null)
    try {
      const r = await axios.post('/api/video/text2video', { prompt })
      setVideoGen(r.data)
    } catch (e) {
      alert('Video not configured or API key missing')
    }
  }

  const fetchVideo = async () => {
    const generation_id = videoGen?.generation_id || videoGen?.id
    if (!generation_id) return
    const r = await axios.get('/api/video/fetch', { params: { generation_id, state: 'completed' } })
    setVideoStatus(r.data)
  }

  const runChat = async () => {
    setChatResponse('')
    try {
      const payload = { messages: [{ role: 'user', content: chatInput }] }
      const r = await axios.post('/api/text', { payload })
      setChatResponse(JSON.stringify(r.data, null, 2))
    } catch (e) {
      setChatResponse('Text completion not configured on server (.env)')
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1>ModelsLab Playground</h1>

      <section className="card">
        <h2>Text to Image</h2>
        <input style={{width:'100%'}} value={prompt} onChange={(e)=>setPrompt(e.target.value)} />
        <div style={{display:'flex', gap:8, marginTop:8}}>
          <button onClick={generateImage}>Generate Image</button>
        </div>
        {imageUrl && <img src={imageUrl} alt="gen" style={{maxWidth:'100%', marginTop:12}} />}
      </section>

      <section className="card">
        <h2>Image to Image</h2>
        <p>Use server route /api/images/img2img via API; UI omitted for brevity.</p>
      </section>

      <section className="card">
        <h2>TTS</h2>
        <input style={{width:'100%'}} value={textInput} onChange={(e)=>setTextInput(e.target.value)} />
        <div style={{display:'flex', gap:8, marginTop:8}}>
          <button onClick={tts}>Synthesize</button>
        </div>
        {ttsResult?.links?.[0] && (
          <audio controls src={ttsResult.links[0]} style={{marginTop:12}} />
        )}
      </section>

      <section className="card">
        <h2>Text to Video</h2>
        <div style={{display:'flex', gap:8}}>
          <button onClick={genVideo}>Start Generation</button>
          <button onClick={fetchVideo} disabled={!videoGen}>Fetch Status</button>
        </div>
        {videoStatus?.video?.url && (
          <video controls style={{maxWidth:'100%', marginTop:12}} src={videoStatus.video.url} />
        )}
        {(videoGen || videoStatus) && <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(videoStatus || videoGen, null, 2)}</pre>}
      </section>

      <section className="card">
        <h2>Text Completion</h2>
        <input style={{width:'100%'}} value={chatInput} onChange={(e)=>setChatInput(e.target.value)} />
        <div style={{display:'flex', gap:8, marginTop:8}}>
          <button onClick={runChat}>Run</button>
        </div>
        {chatResponse && <pre style={{whiteSpace:'pre-wrap'}}>{chatResponse}</pre>}
      </section>
    </div>
  )
}
