using TradingPlatform.Core.Models;
using TradingPlatform.Data.Persistence;

namespace TradingPlatform.Core.Services
{
    public interface IUserProfileService
    {
        Task<UserProfile?> GetProfileAsync(string userId);
        Task SaveProfileAsync(UserProfile profile);
        Task<string> GetCurrentUserIdAsync();
        Task SetCurrentUserIdAsync(string userId);
        Task<List<UserProfile>> GetAllProfilesAsync();
        Task DeleteProfileAsync(string userId);
    }

    public class UserProfileService : IUserProfileService
    {
        private readonly IDataContext _dataContext;
        private const string CurrentUserKey = "CurrentUserId";

        public UserProfileService(IDataContext dataContext)
        {
            _dataContext = dataContext;
        }

        public async Task<UserProfile?> GetProfileAsync(string userId)
        {
            var profileJson = await _dataContext.UserSettings.Get($"Profile_{userId}");
            if (!string.IsNullOrEmpty(profileJson))
            {
                return System.Text.Json.JsonSerializer.Deserialize<UserProfile>(profileJson);
            }
            return null;
        }

        public async Task SaveProfileAsync(UserProfile profile)
        {
            var profileJson = System.Text.Json.JsonSerializer.Serialize(profile);
            await _dataContext.UserSettings.Upsert(new UserSetting
            {
                Key = $"Profile_{profile.UserId}",
                Value = profileJson
            });
        }

        public async Task<string> GetCurrentUserIdAsync()
        {
            var userId = await _dataContext.UserSettings.Get(CurrentUserKey);
            return userId ?? "default";
        }

        public async Task SetCurrentUserIdAsync(string userId)
        {
            await _dataContext.UserSettings.Upsert(new UserSetting
            {
                Key = CurrentUserKey,
                Value = userId
            });
        }

        public async Task<List<UserProfile>> GetAllProfilesAsync()
        {
            var profiles = new List<UserProfile>();
            var settings = await _dataContext.UserSettings.GetAll();
            
            foreach (var setting in settings.Where(s => s.Key.StartsWith("Profile_")))
            {
                var profile = System.Text.Json.JsonSerializer.Deserialize<UserProfile>(setting.Value);
                if (profile != null)
                    profiles.Add(profile);
            }

            return profiles;
        }

        public async Task DeleteProfileAsync(string userId)
        {
            await _dataContext.UserSettings.Delete($"Profile_{userId}");
        }
    }

    public class UserProfile
    {
        public string UserId { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime LastLogin { get; set; } = DateTime.UtcNow;
        public Dictionary<string, object> Preferences { get; set; } = new();
        public List<string> FavoriteSymbols { get; set; } = new();
        public string Theme { get; set; } = "Dark";
        public bool EnableNotifications { get; set; } = true;
        public bool EnableSoundAlerts { get; set; } = false;
        public string DefaultStrategy { get; set; } = string.Empty;
        public decimal DefaultRiskPercent { get; set; } = 1.0m;
    }
}