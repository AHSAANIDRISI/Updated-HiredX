import React, { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Download,
  User,
  Briefcase,
  GraduationCap,
  Code,
  Award,
  Loader2,
  Trash2
} from "lucide-react";
import { 
  parseResumeFromPdf, 
  isValidPdfFile, 
  isFileSizeAcceptable,
  type Resume,
  type ParsedResumeData 
} from "@/lib/resume-parser";

interface UploadState {
  isUploading: boolean;
  isDragOver: boolean;
  error: string | null;
  success: boolean;
}

export default function ResumeScanner() {
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    isDragOver: false,
    error: null,
    success: false
  });
  const [parsedData, setParsedData] = useState<ParsedResumeData | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setUploadState(prev => ({ ...prev, isDragOver: true }));
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setUploadState(prev => ({ ...prev, isDragOver: false }));
  }, []);

  const processFile = async (file: File) => {
    setUploadState({
      isUploading: true,
      isDragOver: false,
      error: null,
      success: false
    });
    setSelectedFile(file);

    try {
      // Validate file
      if (!isValidPdfFile(file)) {
        throw new Error("Please upload a valid PDF file");
      }

      if (!isFileSizeAcceptable(file, 10)) {
        throw new Error("File size must be less than 10MB");
      }

      // Create file URL for parsing
      const fileUrl = URL.createObjectURL(file);
      
      // Parse the resume
      const result = await parseResumeFromPdf(fileUrl);
      
      // Clean up the URL
      URL.revokeObjectURL(fileUrl);
      
      setParsedData(result);
      setUploadState({
        isUploading: false,
        isDragOver: false,
        error: null,
        success: true
      });
    } catch (error) {
      console.error("Error parsing resume:", error);
      setUploadState({
        isUploading: false,
        isDragOver: false,
        error: error instanceof Error ? error.message : "Failed to parse resume",
        success: false
      });
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File input change event triggered');
    const files = e.target.files;
    console.log('Selected files:', files);
    if (files && files.length > 0) {
      console.log('Processing file:', files[0].name);
      processFile(files[0]);
    }
  }, []);

  const downloadReport = () => {
    if (!parsedData || !selectedFile) return;
    
    const report = {
      fileName: selectedFile.name,
      uploadDate: new Date().toISOString(),
      resume: parsedData.resume,
      summary: {
        totalSections: Object.keys(parsedData.sections).length,
        totalLines: parsedData.lines.length,
        totalTextItems: parsedData.textItems.length
      }
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-analysis-${selectedFile.name.replace('.pdf', '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            AI Resume Scanner
          </CardTitle>
          <CardDescription>
            Upload your resume to get AI-powered analysis and insights
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`relative flex h-48 items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
              uploadState.isDragOver
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25"
            } ${
              uploadState.isUploading ? "pointer-events-none opacity-50" : "cursor-pointer hover:border-primary/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => {
              console.log('Drag area clicked');
              const fileInput = document.getElementById('file-upload');
              console.log('File input from drag area:', fileInput);
              fileInput?.click();
            }}
          >
            <input
              id="file-upload"
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploadState.isUploading}
            />
            <div className="text-center">
              {uploadState.isUploading ? (
                <>
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                  <p className="mt-2 text-sm text-muted-foreground">Parsing resume...</p>
                </>
              ) : (
                <>
                  <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Drop your PDF resume here or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground">Maximum file size: 10MB</p>
                </>
              )}
            </div>
          </div>
          
          {uploadState.error && (
            <Alert className="mt-4" variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{uploadState.error}</AlertDescription>
            </Alert>
          )}
          
          {uploadState.success && selectedFile && (
            <Alert className="mt-4">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Successfully parsed {selectedFile.name}
              </AlertDescription>
            </Alert>
          )}
          
          <div className="mt-4 flex gap-3">
            <Button 
              onClick={() => {
                console.log('Upload button clicked');
                const fileInput = document.getElementById('file-upload');
                console.log('File input element:', fileInput);
                fileInput?.click();
              }}
              disabled={uploadState.isUploading}
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload Resume
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              disabled={!selectedFile}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
            <Button 
              variant="outline" 
              onClick={downloadReport}
              disabled={!parsedData}
            >
              <Download className="mr-2 h-4 w-4" />
              Download Report
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {parsedData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Resume Analysis Results
            </CardTitle>
            <CardDescription>
              Extracted information and insights from your resume
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="profile" className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  Profile
                </TabsTrigger>
                <TabsTrigger value="experience" className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4" />
                  Experience
                </TabsTrigger>
                <TabsTrigger value="education" className="flex items-center gap-1">
                  <GraduationCap className="h-4 w-4" />
                  Education
                </TabsTrigger>
                <TabsTrigger value="skills" className="flex items-center gap-1">
                  <Code className="h-4 w-4" />
                  Skills
                </TabsTrigger>
                <TabsTrigger value="projects" className="flex items-center gap-1">
                  <Award className="h-4 w-4" />
                  Projects
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Personal Information</h4>
                    <div className="space-y-1 text-sm">
                      <p><strong>Name:</strong> {parsedData.resume.profile.name || 'Not found'}</p>
                      <p><strong>Email:</strong> {parsedData.resume.profile.email || 'Not found'}</p>
                      <p><strong>Phone:</strong> {parsedData.resume.profile.phone || 'Not found'}</p>
                      <p><strong>Location:</strong> {parsedData.resume.profile.location || 'Not found'}</p>
                      <p><strong>URL:</strong> {parsedData.resume.profile.url || 'Not found'}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold">Summary</h4>
                    <p className="text-sm text-muted-foreground">
                      {parsedData.resume.profile.summary || 'No summary found'}
                    </p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="experience" className="space-y-4">
                {parsedData.resume.workExperiences.length > 0 ? (
                  <div className="space-y-4">
                    {parsedData.resume.workExperiences.map((exp, index) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold">{exp.jobTitle}</h4>
                              <p className="text-sm text-muted-foreground">{exp.company}</p>
                            </div>
                            <Badge variant="outline">{exp.date}</Badge>
                          </div>
                          {exp.descriptions.length > 0 && (
                            <ul className="list-disc list-inside space-y-1 text-sm">
                              {exp.descriptions.map((desc, i) => (
                                <li key={i}>{desc}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No work experience found</p>
                )}
              </TabsContent>

              <TabsContent value="education" className="space-y-4">
                {parsedData.resume.educations.length > 0 ? (
                  <div className="space-y-4">
                    {parsedData.resume.educations.map((edu, index) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold">{edu.degree}</h4>
                              <p className="text-sm text-muted-foreground">{edu.school}</p>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline">{edu.date}</Badge>
                              {edu.gpa && <p className="text-xs text-muted-foreground mt-1">GPA: {edu.gpa}</p>}
                            </div>
                          </div>
                          {edu.descriptions.length > 0 && (
                            <ul className="list-disc list-inside space-y-1 text-sm">
                              {edu.descriptions.map((desc, i) => (
                                <li key={i}>{desc}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No education found</p>
                )}
              </TabsContent>

              <TabsContent value="skills" className="space-y-4">
                <div className="space-y-4">
                  {parsedData.resume.skills.featuredSkills.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Featured Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {parsedData.resume.skills.featuredSkills.map((skill, index) => (
                          <Badge key={index} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {parsedData.resume.skills.descriptions.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Skill Descriptions</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        {parsedData.resume.skills.descriptions.map((desc, index) => (
                          <li key={index}>{desc}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {parsedData.resume.skills.featuredSkills.length === 0 && parsedData.resume.skills.descriptions.length === 0 && (
                    <p className="text-sm text-muted-foreground">No skills found</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="projects" className="space-y-4">
                {parsedData.resume.projects.length > 0 ? (
                  <div className="space-y-4">
                    {parsedData.resume.projects.map((project, index) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <h4 className="font-semibold">{project.project}</h4>
                            <Badge variant="outline">{project.date}</Badge>
                          </div>
                          {project.descriptions.length > 0 && (
                            <ul className="list-disc list-inside space-y-1 text-sm">
                              {project.descriptions.map((desc, i) => (
                                <li key={i}>{desc}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No projects found</p>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Analysis Summary */}
      {parsedData && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Summary</CardTitle>
            <CardDescription>Overview of extracted data and parsing statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <h4 className="font-semibold">Sections Found</h4>
                <p className="text-2xl font-bold text-primary">{Object.keys(parsedData.sections).length}</p>
                <p className="text-xs text-muted-foreground">Resume sections detected</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold">Text Lines</h4>
                <p className="text-2xl font-bold text-primary">{parsedData.lines.length}</p>
                <p className="text-xs text-muted-foreground">Lines of text processed</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold">Text Items</h4>
                <p className="text-2xl font-bold text-primary">{parsedData.textItems.length}</p>
                <p className="text-xs text-muted-foreground">Individual text elements</p>
              </div>
            </div>
            
            <Separator className="my-4" />
            
            <div className="space-y-2">
              <h4 className="font-semibold">Completeness Score</h4>
              <div className="space-y-2">
                {[
                  { label: 'Profile Information', score: getProfileCompleteness(parsedData.resume.profile) },
                  { label: 'Work Experience', score: parsedData.resume.workExperiences.length > 0 ? 100 : 0 },
                  { label: 'Education', score: parsedData.resume.educations.length > 0 ? 100 : 0 },
                  { label: 'Skills', score: parsedData.resume.skills.featuredSkills.length > 0 ? 100 : 0 },
                  { label: 'Projects', score: parsedData.resume.projects.length > 0 ? 100 : 0 }
                ].map((item, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{item.label}</span>
                      <span>{item.score}%</span>
                    </div>
                    <Progress value={item.score} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Helper function to calculate profile completeness
function getProfileCompleteness(profile: Resume['profile']): number {
  const fields = [profile.name, profile.email, profile.phone, profile.location, profile.url];
  const filledFields = fields.filter(field => field && field.trim() !== '').length;
  return Math.round((filledFields / fields.length) * 100);
}
