import React, { useState } from "react";
import {
  Calendar,
  Sparkles,
  Image,
  FileText,
  Download,
  Loader2,
} from "lucide-react";

export default function SocialMediaAgent() {
  const [businessInfo, setBusinessInfo] = useState({
    name: "",
    industry: "",
    tone: "professional",
    targetAudience: "",
    goals: "",
  });

  const [loading, setLoading] = useState(false);
  const [contentCalendar, setContentCalendar] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [generatingCaption, setGeneratingCaption] = useState(false);

  const generateContentCalendar = async () => {
    if (!businessInfo.name || !businessInfo.industry) {
      alert("Please fill in business name and industry");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Create a 7-day social media content calendar for a ${
                businessInfo.industry
              } business called "${businessInfo.name}".

Target audience: ${businessInfo.targetAudience || "general"}
Goals: ${businessInfo.goals || "engagement and brand awareness"}
Tone: ${businessInfo.tone}

Return ONLY a JSON array with 7 posts, no preamble or markdown. Each post should have:
- day: (Monday, Tuesday, etc)
- contentType: (Educational, Promotional, Behind-the-scenes, User-generated, Testimonial, Tips, Engagement)
- topic: (brief topic)
- platforms: array of platforms (Instagram, Facebook, LinkedIn, Twitter)
- bestTime: (time to post like "9:00 AM" or "6:00 PM")

Example format:
[{"day":"Monday","contentType":"Educational","topic":"Industry tip about X","platforms":["Instagram","Facebook"],"bestTime":"9:00 AM"}]`,
            },
          ],
        }),
      });

      const data = await response.json();
      const text = data.content.find((c) => c.type === "text")?.text || "";
      const cleanText = text.replace(/```json|```/g, "").trim();
      const calendar = JSON.parse(cleanText);
      setContentCalendar(calendar);
    } catch (error) {
      alert("Error generating calendar: " + error.message);
    }
    setLoading(false);
  };

  const generateCaption = async (post) => {
    setSelectedPost(post);
    setGeneratingCaption(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Write 3 engaging social media caption variations for this post:

Business: ${businessInfo.name} (${businessInfo.industry})
Content Type: ${post.contentType}
Topic: ${post.topic}
Platforms: ${post.platforms.join(", ")}
Tone: ${businessInfo.tone}
Target Audience: ${businessInfo.targetAudience}

Return ONLY a JSON object with no preamble or markdown:
{
  "captions": [
    {"version": "Short & Punchy", "text": "caption here", "hashtags": ["tag1", "tag2"]},
    {"version": "Detailed", "text": "caption here", "hashtags": ["tag1", "tag2"]},
    {"version": "Question/Engagement", "text": "caption here", "hashtags": ["tag1", "tag2"]}
  ],
  "visualSuggestion": "description of what image/graphic to create"
}`,
            },
          ],
        }),
      });

      const data = await response.json();
      const text = data.content.find((c) => c.type === "text")?.text || "";
      const cleanText = text.replace(/```json|```/g, "").trim();
      const captionData = JSON.parse(cleanText);

      setSelectedPost({ ...post, ...captionData });
    } catch (error) {
      alert("Error generating captions: " + error.message);
    }
    setGeneratingCaption(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
            <Sparkles className="text-purple-600" />
            AI Social Media Agent
          </h1>
          <p className="text-gray-600">
            Generate content calendars and captions in seconds
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Client Information
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Business Name *
              </label>
              <input
                type="text"
                value={businessInfo.name}
                onChange={(e) =>
                  setBusinessInfo({ ...businessInfo, name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Bella's Bakery"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Industry *
              </label>
              <input
                type="text"
                value={businessInfo.industry}
                onChange={(e) =>
                  setBusinessInfo({ ...businessInfo, industry: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Bakery, Fitness, Real Estate"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Audience
              </label>
              <input
                type="text"
                value={businessInfo.targetAudience}
                onChange={(e) =>
                  setBusinessInfo({
                    ...businessInfo,
                    targetAudience: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Young professionals, Parents, Small business owners"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand Tone
              </label>
              <select
                value={businessInfo.tone}
                onChange={(e) =>
                  setBusinessInfo({ ...businessInfo, tone: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual & Friendly</option>
                <option value="inspirational">Inspirational</option>
                <option value="humorous">Humorous</option>
                <option value="educational">Educational</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Marketing Goals
              </label>
              <input
                type="text"
                value={businessInfo.goals}
                onChange={(e) =>
                  setBusinessInfo({ ...businessInfo, goals: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Increase followers, Drive website traffic, Generate leads"
              />
            </div>
          </div>

          <button
            onClick={generateContentCalendar}
            disabled={loading}
            className="mt-4 w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Generating Calendar...
              </>
            ) : (
              <>
                <Calendar size={20} />
                Generate 7-Day Content Calendar
              </>
            )}
          </button>
        </div>

        {contentCalendar && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              7-Day Content Calendar
            </h2>
            <div className="grid gap-4">
              {contentCalendar.map((post, idx) => (
                <div
                  key={idx}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-gray-800">{post.day}</h3>
                      <p className="text-sm text-purple-600 font-medium">
                        {post.contentType}
                      </p>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {post.bestTime}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-2">{post.topic}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {post.platforms.map((platform) => (
                      <span
                        key={platform}
                        className="text-xs bg-gray-100 px-2 py-1 rounded"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => generateCaption(post)}
                    className="text-sm bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
                  >
                    <FileText size={16} />
                    Generate Captions
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedPost && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Generated Captions - {selectedPost.day}
            </h2>

            {generatingCaption ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-purple-600" size={40} />
              </div>
            ) : selectedPost.captions ? (
              <>
                <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                    <Image size={18} />
                    Visual Suggestion
                  </h3>
                  <p className="text-gray-700">
                    {selectedPost.visualSuggestion}
                  </p>
                </div>

                {selectedPost.captions.map((caption, idx) => (
                  <div
                    key={idx}
                    className="mb-4 p-4 border border-gray-200 rounded-lg"
                  >
                    <h3 className="font-bold text-gray-800 mb-2">
                      {caption.version}
                    </h3>
                    <p className="text-gray-700 mb-3 whitespace-pre-wrap">
                      {caption.text}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {caption.hashtags.map((tag) => (
                        <span key={tag} className="text-sm text-blue-600">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${caption.text}\n\n${caption.hashtags
                            .map((t) => "#" + t)
                            .join(" ")}`
                        );
                        alert("Caption copied to clipboard!");
                      }}
                      className="mt-3 text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200 transition"
                    >
                      Copy Caption
                    </button>
                  </div>
                ))}
              </>
            ) : null}
          </div>
        )}

        {!contentCalendar && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              💡 How to Use This Agent
            </h2>
            <ol className="space-y-3 text-gray-700">
              <li>
                <strong>1. Fill in client details</strong> - The more specific,
                the better the results
              </li>
              <li>
                <strong>2. Generate calendar</strong> - Get a full week of
                content ideas in seconds
              </li>
              <li>
                <strong>3. Create captions</strong> - Click any post to generate
                3 caption variations
              </li>
              <li>
                <strong>4. Copy & customize</strong> - Use the captions as a
                starting point, add your client's voice
              </li>
              <li>
                <strong>5. Create visuals</strong> - Use the visual suggestions
                with Canva or design tools
              </li>
            </ol>
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Pro tip:</strong> Charge $500-1500/month per client for
                social media management. This tool helps you manage 5-10 clients
                efficiently, getting you to $10k faster.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
