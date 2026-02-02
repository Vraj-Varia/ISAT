import math
import torch
import torch.nn.functional as F
from torch.utils.data import DataLoader
from H5Dataset import H5Dataset
from CloudPredictor import CloudPredictor


def compute_psnr(mse: float, max_val: float = 1.0) -> float:
    if mse <= 0:
        return float('inf')
    return 10.0 * math.log10((max_val * max_val) / mse)


def main():
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")

    # Dataset and loader
    dataset = H5Dataset(['JUL'], target_size=(128, 128))
    loader = DataLoader(dataset, batch_size=8, shuffle=False, num_workers=0, pin_memory=True)

    # Model
    model = CloudPredictor().to(device)
    model.load_state_dict(torch.load('output/model_weights_h5.pth', map_location=device))
    model.eval()

    total_mse = 0.0
    total_psnr = 0.0
    num_batches = 0

    print('Evaluating...')
    with torch.no_grad():
        for batch_idx, (inputs, targets) in enumerate(loader):
            # Limit evaluation to a reasonable number of batches
            if batch_idx >= 100:  # ~ up to 100 batches
                break

            inputs = inputs.to(device, non_blocking=True)
            targets = targets.to(device, non_blocking=True)

            preds = model(inputs)
            mse = F.mse_loss(preds, targets, reduction='mean').item()
            psnr = compute_psnr(mse, max_val=1.0)

            total_mse += mse
            total_psnr += psnr
            num_batches += 1

            if (batch_idx + 1) % 10 == 0:
                print(f"Batch {batch_idx+1}: MSE={mse:.6f}, PSNR={psnr:.2f} dB")

    if num_batches == 0:
        print('No batches evaluated.')
        return

    avg_mse = total_mse / num_batches
    avg_psnr = total_psnr / num_batches

    print('\nEvaluation complete:')
    print(f"- Batches evaluated: {num_batches}")
    print(f"- Average MSE: {avg_mse:.6f}")
    print(f"- Average PSNR: {avg_psnr:.2f} dB")


if __name__ == '__main__':
    main()
