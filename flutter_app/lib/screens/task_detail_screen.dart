import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:record/record.dart';
import 'package:path_provider/path_provider.dart';
import '../models/task_model.dart';
import 'upload_status_screen.dart';
import 'package:path/path.dart' as p;
import 'package:file_picker/file_picker.dart';
import 'package:flutter/foundation.dart'; // For Uint8List and kIsWeb

class TaskDetailScreen extends StatefulWidget {
  final TaskModel task;
  const TaskDetailScreen({super.key, required this.task});

  @override
  State<TaskDetailScreen> createState() => _TaskDetailScreenState();
}

class _TaskDetailScreenState extends State<TaskDetailScreen> {
  Uint8List? _selectedFileBytes;
  String? _selectedFileName;
  final ImagePicker _picker = ImagePicker();
  final AudioRecorder _audioRecorder = AudioRecorder();
  bool _isRecording = false;
  String? _recordedAudioPath;
  final TextEditingController _textController = TextEditingController();

  @override
  void dispose() {
    _audioRecorder.dispose();
    _textController.dispose();
    super.dispose();
  }

  Future<void> _captureMedia() async {
    try {
      if (widget.task.type == 'image') {
        final XFile? photo = await _picker.pickImage(source: ImageSource.camera);
        if (photo != null) {
          final bytes = await photo.readAsBytes();
          setState(() {
            _selectedFileBytes = bytes;
            _selectedFileName = photo.name;
          });
        }
      } else if (widget.task.type == 'video') {
        final XFile? video = await _picker.pickVideo(source: ImageSource.camera);
        if (video != null) {
          final bytes = await video.readAsBytes();
          setState(() {
            _selectedFileBytes = bytes;
            _selectedFileName = video.name;
          });
        }
      } else if (widget.task.type == 'audio') {
        if (_isRecording) {
          final path = await _audioRecorder.stop();
          setState(() {
            _isRecording = false;
            _recordedAudioPath = path;
          });
          if (path != null) {
             final file = File(path);
             final bytes = await file.readAsBytes();
             setState(() {
               _selectedFileBytes = bytes;
               _selectedFileName = p.basename(path);
             });
          }
        } else {
          if (await _audioRecorder.hasPermission()) {
            final dir = await getApplicationDocumentsDirectory();
            final filePath = p.join(dir.path, 'audio_${DateTime.now().millisecondsSinceEpoch}.m4a');
            await _audioRecorder.start(const RecordConfig(), path: filePath);
            setState(() => _isRecording = true);
          }
        }
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
    }
  }

  Future<void> _uploadFromGallery() async {
    try {
      if (widget.task.type == 'image') {
        final XFile? image = await _picker.pickImage(source: ImageSource.gallery);
        if (image != null) {
          final bytes = await image.readAsBytes();
          setState(() {
            _selectedFileBytes = bytes;
            _selectedFileName = image.name;
          });
        }
      } else if (widget.task.type == 'video') {
        final XFile? video = await _picker.pickVideo(source: ImageSource.gallery);
        if (video != null) {
           final bytes = await video.readAsBytes();
           setState(() {
              _selectedFileBytes = bytes;
              _selectedFileName = video.name;
           });
        }
      } else if (widget.task.type == 'audio') {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Audio requires capturing within app for now.'))
        );
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
    }
  }
  
  Future<void> _pickAnyFile() async {
    try {
      FilePickerResult? result = await FilePicker.platform.pickFiles(withData: true);

      if (result != null && result.files.single.bytes != null) {
        setState(() {
          _selectedFileBytes = result.files.single.bytes!;
          _selectedFileName = result.files.single.name;
        });
      } else if (result != null && result.files.single.path != null) {
         // Fallback for non-web where path might be provided instead of bytes directly
         final file = File(result.files.single.path!);
         final bytes = await file.readAsBytes();
         setState(() {
           _selectedFileBytes = bytes;
           _selectedFileName = result.files.single.name;
         });
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
    }
  }

  void _submit() {
    if (widget.task.type == 'text') {
      if (_textController.text.trim().isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please enter some text first')),
        );
        return;
      }
      
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => UploadStatusScreen(
            taskId: widget.task.id,
            textContent: _textController.text.trim(),
          ),
        ),
      );
      return;
    }

    if (_selectedFileBytes == null || _selectedFileName == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select or capture a file first')),
      );
      return;
    }

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => UploadStatusScreen(
          taskId: widget.task.id,
          fileBytes: _selectedFileBytes,
          fileName: _selectedFileName,
          textContent: _textController.text.trim().isEmpty ? null : _textController.text.trim(),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Task Detail')),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(widget.task.title, style: Theme.of(context).textTheme.headlineSmall),
                    const SizedBox(height: 8),
                    Text('Type: ${widget.task.type.toUpperCase()}', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.blue)),
                    const SizedBox(height: 16),
                    Text(widget.task.description, style: Theme.of(context).textTheme.bodyLarge),
                    const Divider(height: 32),
                    
                    if (_selectedFileName != null)
                      Container(
                        padding: const EdgeInsets.all(12),
                        color: Colors.grey[200],
                        child: Row(
                          children: [
                            const Icon(Icons.check_circle, color: Colors.green),
                            const SizedBox(width: 8),
                            Expanded(child: Text('File selected: $_selectedFileName')),
                            IconButton(
                                icon: const Icon(Icons.close),
                                onPressed: () => setState(() {
                                   _selectedFileBytes = null;
                                   _selectedFileName = null;
                                }),
                            ),
                          ],
                        ),
                      ),
        
                    const SizedBox(height: 16),
                    
                    if (widget.task.type == 'text')
                      TextField(
                        controller: _textController,
                        maxLines: 5,
                        autofocus: true,
                        decoration: const InputDecoration(
                          hintText: 'Enter your response here...',
                          border: OutlineInputBorder(),
                        ),
                      )
                    else ...[ 
                      ElevatedButton.icon(
                        onPressed: _captureMedia,
                        icon: Icon(widget.task.type == 'audio' ? (_isRecording ? Icons.stop : Icons.mic) : Icons.camera_alt),
                        label: Text(widget.task.type == 'audio' 
                          ? (_isRecording ? 'Stop Recording' : 'Start Recording') 
                          : 'Capture Media'),
                      ),
                      const SizedBox(height: 8),
                      if (widget.task.type != 'audio')
                        OutlinedButton.icon(
                          onPressed: _uploadFromGallery,
                          icon: const Icon(Icons.photo_library),
                          label: const Text('Upload From Gallery'),
                        ),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        onPressed: _pickAnyFile,
                        icon: const Icon(Icons.folder_open),
                        label: const Text('Pick Any File'),
                      ),
                      const SizedBox(height: 16),
                      TextField(
                        controller: _textController,
                        maxLines: 3,
                        decoration: const InputDecoration(
                          hintText: 'Add a description (optional)...',
                          border: OutlineInputBorder(),
                          labelText: 'Description (optional)',
                        ),
                      ),
                    ],
                  ]
                ),
              ),
            ),
            
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.blue,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                onPressed: _submit,
                child: const Text('Submit', style: TextStyle(fontSize: 18)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
