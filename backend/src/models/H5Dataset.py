import os
import h5py
import torch
import numpy as np
from torch.utils.data import Dataset
import torch.nn.functional as F

class H5Dataset(Dataset):
    def __init__(self, folder_paths, image_keys=['IMG_VIS', 'IMG_MIR', 'IMG_SWIR'], target_size=(128, 128), transform=None):
        if isinstance(folder_paths, str):
            folder_paths = [folder_paths]
        self.file_paths = []
        for folder_path in folder_paths:
            self.file_paths.extend([os.path.join(folder_path, f) for f in os.listdir(folder_path) if f.endswith('.h5')])
        self.file_paths = sorted(self.file_paths)
        self.image_keys = image_keys
        self.target_size = target_size
        self.transform = transform
        print(f"Found {len(self.file_paths)} .h5 files")

    def __len__(self):
        return len(self.file_paths) - 5  # We predict t+1, t+2, t+3, t+4, t+5 from t-1 and t

    def __getitem__(self, idx):
        try:
            # Load data from .h5 files
            with h5py.File(self.file_paths[idx], 'r') as f:
                data_tm1 = self._load_multiband_data(f)
            with h5py.File(self.file_paths[idx + 1], 'r') as f:
                data_t = self._load_multiband_data(f)
            with h5py.File(self.file_paths[idx + 2], 'r') as f:
                data_tp1 = self._load_multiband_data(f)
            with h5py.File(self.file_paths[idx + 3], 'r') as f:
                data_tp2 = self._load_multiband_data(f)
            with h5py.File(self.file_paths[idx + 4], 'r') as f:
                data_tp3 = self._load_multiband_data(f)
            with h5py.File(self.file_paths[idx + 5], 'r') as f:
                data_tp4 = self._load_multiband_data(f)
            with h5py.File(self.file_paths[idx + 6], 'r') as f:
                data_tp5 = self._load_multiband_data(f)

            # Process data to get input and output tensors
            input_tm1 = self._process_data(data_tm1)
            input_t = self._process_data(data_t)
            output_tp1 = self._process_data(data_tp1)
            output_tp2 = self._process_data(data_tp2)
            output_tp3 = self._process_data(data_tp3)
            output_tp4 = self._process_data(data_tp4)
            output_tp5 = self._process_data(data_tp5)

            # Concatenate input and output channels
            input_imgs = torch.cat([input_tm1, input_t], dim=0)  # 6 channels (3+3)
            output_imgs = torch.cat([output_tp1, output_tp2, output_tp3, output_tp4, output_tp5], dim=0)  # 15 channels (5*3)

            return input_imgs, output_imgs
        except Exception as e:
            print(f"Error loading data at index {idx}: {e}")
            # Return a fallback tensor if there's an error
            input_imgs = torch.zeros(6, self.target_size[0], self.target_size[1])
            output_imgs = torch.zeros(15, self.target_size[0], self.target_size[1])
            return input_imgs, output_imgs

    def _load_multiband_data(self, h5_file):
        """Load data from multiple image bands and combine them"""
        combined_data = []
        # Get shape from the first available key
        shape = None
        for key in self.image_keys:
            if key in h5_file:
                shape = h5_file[key][:].shape[1:]  # (H, W)
                break
        if shape is None:
            raise ValueError(f"No valid image keys found in file. Available keys: {list(h5_file.keys())}")

        for key in self.image_keys:
            if key in h5_file:
                data = h5_file[key][:]  # Shape: (1, H, W)
                # Remove the single channel dimension and normalize properly
                data = data.squeeze(0)  # Shape: (H, W)
                # Convert to float32 and normalize to [0, 1] range properly
                data = data.astype(np.float32)
                # Use proper normalization based on data type
                if data.max() > 1.0:  # If data is not already normalized
                    data = (data - data.min()) / (data.max() - data.min() + 1e-8)
            else:
                # Pad with zeros if band is missing
                data = np.zeros(shape, dtype=np.float32)
            combined_data.append(data)

        # Stack the bands: (H, W, C) -> (C, H, W)
        combined_data = np.stack(combined_data, axis=2)  # Shape: (H, W, C)
        combined_data = combined_data.transpose(2, 0, 1)  # Shape: (C, H, W)
        return combined_data

    def _process_data(self, data):
        """Convert numpy array to torch tensor, resize, and apply transforms"""
        # data shape: (C, H, W)
        img = torch.tensor(data, dtype=torch.float32)
        
        # Resize to target size using interpolation
        img = F.interpolate(img.unsqueeze(0), size=self.target_size, mode='bilinear', align_corners=False)
        img = img.squeeze(0)  # Remove batch dimension
        
        if self.transform:
            img = self.transform(img)
        return img