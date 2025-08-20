import { useState } from 'react';
import { Camera, Upload, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PillIdentifier, type PillIdentificationResult } from '@/lib/pill-identifier';

export default function Identify() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<PillIdentificationResult[]>([]);
  const [shape, setShape] = useState('');
  const [color, setColor] = useState('');
  const [imprint, setImprint] = useState('');

  const handleImageUpload = async (file: File) => {
    setIsProcessing(true);
    try {
      const results = await PillIdentifier.identifyByImage(file);
      setResults(results);
    } catch (error) {
      console.error('Error identifying pill:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // In a real app, you'd implement camera capture here
      // For demo purposes, we'll just simulate it
      setIsProcessing(true);
      setTimeout(() => {
        setResults([{
          name: 'Mock Camera Result - Acetaminophen 500mg',
          confidence: 85,
          description: 'Pain reliever and fever reducer'
        }]);
        setIsProcessing(false);
      }, 2000);
      
      // Stop the camera stream
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('Camera access denied:', error);
    }
  };

  const handleDescriptionIdentify = () => {
    if (!shape && !color && !imprint) {
      return;
    }
    
    setIsProcessing(true);
    setTimeout(() => {
      const results = PillIdentifier.identifyByDescription(shape, color, imprint);
      setResults(results);
      setIsProcessing(false);
    }, 1000);
  };

  return (
    <div className="p-4 pb-24">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Pill Identifier</h2>
      
      {/* Upload Section */}
      <Card className="mb-6">
        <CardContent className="p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Camera className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Take or Upload Photo</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Snap a photo of your pill for identification
            </p>
            <div className="space-y-3">
              <Button 
                onClick={handleCameraCapture}
                className="w-full"
                disabled={isProcessing}
                data-testid="button-camera-capture"
              >
                <Camera className="w-4 h-4 mr-2" />
                Take Photo
              </Button>
              <div className="relative">
                <Button 
                  variant="outline"
                  className="w-full"
                  disabled={isProcessing}
                  data-testid="button-upload-file"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload from Gallery
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  data-testid="input-file-upload"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Manual Description */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">
            Or describe your pill
          </h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="shape">Shape</Label>
              <Select onValueChange={setShape}>
                <SelectTrigger data-testid="select-shape">
                  <SelectValue placeholder="Select shape" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="round">Round</SelectItem>
                  <SelectItem value="oval">Oval</SelectItem>
                  <SelectItem value="square">Square</SelectItem>
                  <SelectItem value="capsule">Capsule</SelectItem>
                  <SelectItem value="diamond">Diamond</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="color">Color</Label>
              <Select onValueChange={setColor}>
                <SelectTrigger data-testid="select-color">
                  <SelectValue placeholder="Select color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="white">White</SelectItem>
                  <SelectItem value="blue">Blue</SelectItem>
                  <SelectItem value="red">Red</SelectItem>
                  <SelectItem value="yellow">Yellow</SelectItem>
                  <SelectItem value="green">Green</SelectItem>
                  <SelectItem value="pink">Pink</SelectItem>
                  <SelectItem value="brown">Brown</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="imprint">Imprint/Text</Label>
              <Input
                id="imprint"
                placeholder="Any numbers or letters on the pill"
                value={imprint}
                onChange={(e) => setImprint(e.target.value)}
                data-testid="input-imprint"
              />
            </div>

            <Button
              onClick={handleDescriptionIdentify}
              className="w-full bg-secondary hover:bg-green-600"
              disabled={isProcessing || (!shape && !color && !imprint)}
              data-testid="button-identify-pill"
            >
              {isProcessing ? 'Identifying...' : 'Identify Pill'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-medium text-gray-900 dark:text-white mb-4">Identification Results</h3>
            <div className="space-y-4">
              {results.map((result, index) => (
                <Alert key={index} className="border-amber-200 dark:border-amber-800">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <div>
                        <p className="font-semibold text-amber-800 dark:text-amber-400">
                          Possible Match ({result.confidence}% confidence)
                        </p>
                        <p className="text-amber-900 dark:text-amber-200 font-medium">
                          {result.name}
                        </p>
                        <p className="text-sm text-amber-700 dark:text-amber-300">
                          {result.description}
                        </p>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
              
              <Alert className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900 dark:bg-opacity-20">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <AlertDescription className="text-xs text-amber-600 dark:text-amber-400">
                  <strong>Disclaimer:</strong> This is a demonstration identification system. 
                  Always consult with a healthcare professional or pharmacist for accurate pill identification.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
