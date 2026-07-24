import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, Alert, ActivityIndicator, Modal, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

// --- Types ---
export interface Education {
  id: string;
  degree: string;
  year: string;
  institution: string;
  cgpa: string;
}

export interface Project {
  id: string;
  title: string;
  points: string[];
}

export interface SkillCategory {
  id: string;
  category: string;
  skills: string;
}

export interface Leadership {
  id: string;
  title: string;
  description: string;
}

export interface CVData {
  name: string;
  linkedin: string;
  github: string;
  email: string;
  phone: string;
  education: Education[];
  projects: Project[];
  skills: SkillCategory[];
  leadership: Leadership[];
}

const defaultCV: CVData = {
  name: 'ISHA NAYAL',
  linkedin: 'linkedin.com/in/isha-nayal/',
  github: 'github.com/IshaNayal',
  email: 'ishanayal16@gmail.com',
  phone: '+91 8527678861',
  education: [
    {
      id: '1',
      degree: 'Bachelor of Technology in Computer Science',
      year: '2024-2028',
      institution: 'Dronacharya College Of Engineering |',
      cgpa: 'CGPA: 7.5/10',
    }
  ],
  projects: [
    {
      id: '1',
      title: 'Local RAG',
      points: [
        'Developed a Local RAG (Retrieval-Augmented Generation) system using Python.',
        'Implemented document embedding and retrieval with FAISS for efficient local vector search.',
        'Enabled offline, privacy-preserving query resolution with context-aware responses.',
        'Optimized the system for fast retrieval, modularity, and ease of local deployment.',
        'Implemented FAISS-based vector search, indexing over 1,000+ documents with average retrieval time under 150s.'
      ]
    },
    {
      id: '2',
      title: 'Rock Fall predediction DL model',
      points: [
        'Preprocessed and cleaned 50,000+ rows of geological and environmental sensor data to prepare for model training.',
        'Performed feature engineering on 30+ key factors influencing rockfall risk, including slope, soil type, and vibration readings.',
        'Developed and trained Deep Neural Network model to predict high-risk zones, achieving ~92% accuracy on validation data.',
        'Evaluated models continuously to ensure >90% reliability in predictions.',
        'Tuned hyperparameters and iterate over 200+ experiments to improve performance for real-time deployment in the application.'
      ]
    }
  ],
  skills: [
    { id: '1', category: 'Programming Languages', skills: 'Python, SQL, C, C++' },
    { id: '2', category: 'Machine Learning & AI', skills: 'Supervised & Unsupervised Learning, Deep Learning, NLP, RAG' },
    { id: '3', category: 'Frameworks & Libraries', skills: 'TensorFlow, PyTorch, Scikit-Learn' },
    { id: '4', category: 'Model Architectures', skills: 'CNN, RNN, LSTM, Transformers' },
    { id: '5', category: 'Data Science & Visualization', skills: 'Pandas, NumPy, Matplotlib, Seaborn, Plotly, Streamlit' },
    { id: '6', category: 'Databases & Vector Stores', skills: 'MySQL, FAISS, ChromaDB, LanceDB' },
    { id: '7', category: 'Tools & Other', skills: 'Git/GitHub, Jupyter Notebook, VS Code' },
  ],
  leadership: [
    { id: '1', title: 'AI Team - Deviators Club', description: 'Collaborated with other domains lead to integrate AI techniques.\nDelivered technical talks on AI/ML/DL fundamentals and real world applications to juniors' }
  ]
};

// --- HTML Generator ---
const generateHTML = (data: CVData) => {
  const projectsHtml = data.projects.map(p => `
    <div class="project">
      <h3>${p.title}</h3>
      <ul>
        ${p.points.map(pt => `<li>${pt}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  const skillsHtml = data.skills.map(s => `
    <div class="skill-row">
      <strong>${s.category}:</strong> ${s.skills}
    </div>
  `).join('');

  const eduHtml = data.education.map(e => `
    <div class="edu-item">
      <div class="flex-row">
        <strong>${e.degree}</strong>
        <strong>${e.year}</strong>
      </div>
      <div class="flex-row">
        <span>${e.institution}</span>
        <span>${e.cgpa}</span>
      </div>
    </div>
  `).join('');

  const leadHtml = data.leadership.map(l => `
    <div class="lead-item">
      <strong>${l.title}:</strong> ${l.description.replace(/\n/g, '<br>')}
    </div>
  `).join('');

  return `
    <html>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
        <style>
          body {
            font-family: 'Times New Roman', Times, serif;
            padding: 40px;
            color: #000;
            line-height: 1.4;
          }
          h1 {
            text-align: center;
            font-size: 32pt;
            margin-bottom: 10px;
            text-transform: uppercase;
          }
          .contact-info {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 15px;
            font-size: 11pt;
            margin-bottom: 25px;
            font-weight: bold;
          }
          .contact-info a {
            color: inherit;
            text-decoration: none;
            transition: opacity 0.2s;
          }
          .contact-info a:hover {
            text-decoration: underline;
          }
          .contact-info i {
            margin-right: 5px;
          }
          .section-title {
            font-size: 18pt;
            font-weight: bold;
            margin-top: 20px;
            margin-bottom: 5px;
            border-bottom: 2px solid #000;
            padding-bottom: 3px;
          }
          .flex-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 2px;
          }
          .edu-item {
            margin-bottom: 10px;
            font-size: 12pt;
          }
          .project h3 {
            font-size: 14pt;
            margin-top: 10px;
            margin-bottom: 5px;
          }
          .project ul {
            margin-top: 0;
            padding-left: 20px;
          }
          .project li {
            font-size: 12pt;
            margin-bottom: 4px;
          }
          .skill-row {
            font-size: 12pt;
            margin-bottom: 6px;
          }
          .lead-item {
            font-size: 12pt;
            margin-bottom: 10px;
          }
        </style>
      </head>
      <body>
        <h1>${data.name}</h1>
        <div class="contact-info">
          ${data.linkedin?.trim() ? `<a href="https://${data.linkedin.replace('https://', '').trim()}"><i class="fab fa-linkedin"></i>${data.linkedin.trim()}</a>` : ''}
          ${data.github?.trim() ? `<a href="https://${data.github.replace('https://', '').trim()}"><i class="fab fa-github"></i>${data.github.trim()}</a>` : ''}
          ${data.email?.trim() ? `<a href="mailto:${data.email.trim()}"><i class="fas fa-envelope"></i>${data.email.trim()}</a>` : ''}
          ${data.phone?.trim() ? `<a href="tel:${data.phone.replace(/\\s+/g, '')}"><i class="fas fa-phone"></i>${data.phone.trim()}</a>` : ''}
        </div>

        <div class="section-title">Education</div>
        ${eduHtml}

        <div class="section-title">Technical Projects</div>
        ${projectsHtml}

        <div class="section-title">Skills</div>
        ${skillsHtml}

        <div class="section-title">Leadership & Achievements</div>
        ${leadHtml}
      </body>
    </html>
  `;
};

// --- Component ---
export default function CVBuilder() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  
  const [cv, setCv] = useState<CVData>(defaultCV);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  useEffect(() => {
    loadCV();
  }, []);

  const loadCV = async () => {
    try {
      const saved = await AsyncStorage.getItem('MY_CV_DATA');
      if (saved) {
        setCv(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load CV", e);
    }
  };

  const saveCV = async (newCv: CVData) => {
    setCv(newCv);
    try {
      await AsyncStorage.setItem('MY_CV_DATA', JSON.stringify(newCv));
    } catch (e) {
      console.error("Failed to save CV", e);
    }
  };

  const handleExportPDF = async () => {
    setIsGenerating(true);
    try {
      const html = generateHTML(cv);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    } catch (error) {
      Alert.alert("Error", "Could not generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const updatePersonalInfo = (key: keyof CVData, value: string) => {
    saveCV({ ...cv, [key]: value });
  };

  const addSkill = () => {
    const newSkill: SkillCategory = { id: Date.now().toString(), category: 'New Category', skills: 'Skill 1, Skill 2' };
    saveCV({ ...cv, skills: [...cv.skills, newSkill] });
  };
  const updateSkill = (id: string, key: 'category'|'skills', val: string) => {
    saveCV({ ...cv, skills: cv.skills.map(s => s.id === id ? { ...s, [key]: val } : s) });
  };
  const deleteSkill = (id: string) => {
    saveCV({ ...cv, skills: cv.skills.filter(s => s.id !== id) });
  };

  const addProject = () => {
    const newProj: Project = { id: Date.now().toString(), title: 'New Project', points: ['Point 1'] };
    saveCV({ ...cv, projects: [...cv.projects, newProj] });
  };
  const updateProjectTitle = (id: string, val: string) => {
    saveCV({ ...cv, projects: cv.projects.map(p => p.id === id ? { ...p, title: val } : p) });
  };
  const updateProjectPoints = (id: string, val: string) => {
    saveCV({ ...cv, projects: cv.projects.map(p => p.id === id ? { ...p, points: val.split('\n') } : p) });
  };
  const deleteProject = (id: string) => {
    saveCV({ ...cv, projects: cv.projects.filter(p => p.id !== id) });
  };

  const addEdu = () => {
    const newEdu: Education = { id: Date.now().toString(), degree: 'Degree', year: 'Year', institution: 'College', cgpa: 'CGPA' };
    saveCV({ ...cv, education: [...cv.education, newEdu] });
  };
  const updateEdu = (id: string, key: keyof Education, val: string) => {
    saveCV({ ...cv, education: cv.education.map(e => e.id === id ? { ...e, [key]: val } : e) });
  };
  const deleteEdu = (id: string) => {
    saveCV({ ...cv, education: cv.education.filter(e => e.id !== id) });
  };

  const addLead = () => {
    const newLead: Leadership = { id: Date.now().toString(), title: 'Role', description: 'Description' };
    saveCV({ ...cv, leadership: [...cv.leadership, newLead] });
  };
  const updateLead = (id: string, key: keyof Leadership, val: string) => {
    saveCV({ ...cv, leadership: cv.leadership.map(l => l.id === id ? { ...l, [key]: val } : l) });
  };
  const deleteLead = (id: string) => {
    saveCV({ ...cv, leadership: cv.leadership.filter(l => l.id !== id) });
  };

  const renderSectionHeader = (title: string, id: string) => (
    <Pressable style={styles.accordionHeader} onPress={() => setExpandedSection(expandedSection === id ? null : id)}>
      <Text style={styles.accordionTitle}>{title}</Text>
      <Ionicons name={expandedSection === id ? "chevron-up" : "chevron-down"} size={24} color={theme.primary} />
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.actionButtonsRow}>
        <Pressable 
          style={({ pressed }) => [styles.actionButton, styles.previewButton, pressed && { opacity: 0.8 }]} 
          onPress={() => setIsPreviewVisible(true)}
        >
          <Ionicons name="eye" size={20} color={theme.primary} style={{ marginRight: 8 }} />
          <Text style={styles.previewButtonText}>Preview</Text>
        </Pressable>

        <Pressable 
          style={({ pressed }) => [styles.actionButton, styles.exportButton, pressed && { opacity: 0.8 }]} 
          onPress={handleExportPDF}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <ActivityIndicator color={theme.surface} />
          ) : (
            <>
              <Ionicons name="document-text" size={20} color={theme.surface} style={{ marginRight: 8 }} />
              <Text style={styles.exportButtonText}>Export PDF</Text>
            </>
          )}
        </Pressable>
      </View>

      {/* Personal Info */}
      <View style={styles.card}>
        {renderSectionHeader("Personal Information", "personal")}
        {expandedSection === "personal" && (
          <View style={styles.accordionContent}>
            <TextInput style={styles.input} value={cv.name} onChangeText={t => updatePersonalInfo('name', t)} placeholder="Full Name" placeholderTextColor={theme.textSecondary} />
            <TextInput style={styles.input} value={cv.email} onChangeText={t => updatePersonalInfo('email', t)} placeholder="Email" placeholderTextColor={theme.textSecondary} />
            <TextInput style={styles.input} value={cv.phone} onChangeText={t => updatePersonalInfo('phone', t)} placeholder="Phone" placeholderTextColor={theme.textSecondary} />
            <TextInput style={styles.input} value={cv.linkedin} onChangeText={t => updatePersonalInfo('linkedin', t)} placeholder="LinkedIn URL" placeholderTextColor={theme.textSecondary} />
            <TextInput style={styles.input} value={cv.github} onChangeText={t => updatePersonalInfo('github', t)} placeholder="GitHub URL" placeholderTextColor={theme.textSecondary} />
          </View>
        )}
      </View>

      {/* Education */}
      <View style={styles.card}>
        {renderSectionHeader("Education", "education")}
        {expandedSection === "education" && (
          <View style={styles.accordionContent}>
            {cv.education.map(edu => (
              <View key={edu.id} style={styles.itemContainer}>
                <TextInput style={[styles.input, { fontWeight: 'bold' }]} value={edu.degree} onChangeText={t => updateEdu(edu.id, 'degree', t)} placeholder="Degree" placeholderTextColor={theme.textSecondary} />
                <TextInput style={styles.input} value={edu.institution} onChangeText={t => updateEdu(edu.id, 'institution', t)} placeholder="Institution" placeholderTextColor={theme.textSecondary} />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TextInput style={[styles.input, { flex: 1 }]} value={edu.year} onChangeText={t => updateEdu(edu.id, 'year', t)} placeholder="Year" placeholderTextColor={theme.textSecondary} />
                  <TextInput style={[styles.input, { flex: 1 }]} value={edu.cgpa} onChangeText={t => updateEdu(edu.id, 'cgpa', t)} placeholder="CGPA" placeholderTextColor={theme.textSecondary} />
                </View>
                <Pressable onPress={() => deleteEdu(edu.id)}><Text style={styles.deleteText}>Delete</Text></Pressable>
              </View>
            ))}
            <Pressable onPress={addEdu} style={styles.addButton}><Text style={styles.addButtonText}>+ Add Education</Text></Pressable>
          </View>
        )}
      </View>
      <View style={styles.card}>
        {renderSectionHeader("Skills", "skills")}
        {expandedSection === "skills" && (
          <View style={styles.accordionContent}>
            {cv.skills.map(skill => (
              <View key={skill.id} style={styles.itemContainer}>
                <TextInput style={[styles.input, { fontWeight: 'bold' }]} value={skill.category} onChangeText={t => updateSkill(skill.id, 'category', t)} />
                <TextInput style={styles.input} value={skill.skills} onChangeText={t => updateSkill(skill.id, 'skills', t)} multiline />
                <Pressable onPress={() => deleteSkill(skill.id)}><Text style={styles.deleteText}>Delete</Text></Pressable>
              </View>
            ))}
            <Pressable onPress={addSkill} style={styles.addButton}><Text style={styles.addButtonText}>+ Add Skill Category</Text></Pressable>
          </View>
        )}
      </View>

      {/* Projects */}
      <View style={styles.card}>
        {renderSectionHeader("Technical Projects", "projects")}
        {expandedSection === "projects" && (
          <View style={styles.accordionContent}>
            {cv.projects.map(proj => (
              <View key={proj.id} style={styles.itemContainer}>
                <TextInput style={[styles.input, { fontWeight: 'bold' }]} value={proj.title} onChangeText={t => updateProjectTitle(proj.id, t)} />
                <TextInput style={styles.input} value={proj.points.join('\n')} onChangeText={t => updateProjectPoints(proj.id, t)} multiline placeholder="Bullet points (newline separated)" placeholderTextColor={theme.textSecondary} />
                <Pressable onPress={() => deleteProject(proj.id)}><Text style={styles.deleteText}>Delete</Text></Pressable>
              </View>
            ))}
            <Pressable onPress={addProject} style={styles.addButton}><Text style={styles.addButtonText}>+ Add Project</Text></Pressable>
          </View>
        )}
      </View>

      {/* Leadership */}
      <View style={styles.card}>
        {renderSectionHeader("Leadership & Achievements", "leadership")}
        {expandedSection === "leadership" && (
          <View style={styles.accordionContent}>
            {cv.leadership.map(lead => (
              <View key={lead.id} style={styles.itemContainer}>
                <TextInput style={[styles.input, { fontWeight: 'bold' }]} value={lead.title} onChangeText={t => updateLead(lead.id, 'title', t)} placeholder="Role / Title" placeholderTextColor={theme.textSecondary} />
                <TextInput style={styles.input} value={lead.description} onChangeText={t => updateLead(lead.id, 'description', t)} multiline placeholder="Description" placeholderTextColor={theme.textSecondary} />
                <Pressable onPress={() => deleteLead(lead.id)}><Text style={styles.deleteText}>Delete</Text></Pressable>
              </View>
            ))}
            <Pressable onPress={addLead} style={styles.addButton}><Text style={styles.addButtonText}>+ Add Leadership</Text></Pressable>
          </View>
        )}
      </View>

      <Modal visible={isPreviewVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsPreviewVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>CV Preview</Text>
            <Pressable onPress={() => setIsPreviewVisible(false)} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Done</Text>
            </Pressable>
          </View>
          <WebView 
            source={{ html: generateHTML(cv) }} 
            style={{ flex: 1 }} 
            originWhitelist={['*']} 
            injectedJavaScript={`
              document.addEventListener('click', function(event) {
                var target = event.target.closest('a');
                if (target && target.href) {
                  event.preventDefault();
                  window.ReactNativeWebView.postMessage(target.href);
                }
              });
              true;
            `}
            onMessage={(event) => {
              const url = event.nativeEvent.data;
              if (url) {
                Linking.openURL(url).catch(err => console.error("Couldn't open link", err));
              }
            }}
          />
        </SafeAreaView>
      </Modal>

    </View>
  );
}

const createStyles = (theme: ThemeColors) => StyleSheet.create({
  container: {
    marginTop: 24,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  previewButton: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.primary,
    shadowColor: theme.shadow,
  },
  exportButton: {
    backgroundColor: theme.primary,
    shadowColor: theme.primary,
  },
  previewButtonText: {
    color: theme.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  exportButtonText: {
    color: theme.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
    marginBottom: 16,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.iconBg,
  },
  accordionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  accordionContent: {
    padding: 16,
  },
  input: {
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    color: theme.textPrimary,
    fontSize: 14,
  },
  itemContainer: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  deleteText: {
    color: '#FF4C4C',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  addButton: {
    padding: 12,
    alignItems: 'center',
    backgroundColor: theme.iconBg,
    borderRadius: 8,
  },
  addButtonText: {
    color: theme.primary,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.surface,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    backgroundColor: theme.surface,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  closeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: theme.iconBg,
    borderRadius: 8,
  },
  closeButtonText: {
    color: theme.primary,
    fontWeight: 'bold',
  }
});
